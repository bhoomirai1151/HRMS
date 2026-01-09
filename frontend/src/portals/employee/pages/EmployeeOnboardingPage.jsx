import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'

function EmployeeOnboardingPage() {
  const { user } = useAuth()
  const [onboardingData, setOnboardingData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOnboardingData()
  }, [user])

  const fetchOnboardingData = async () => {
    if (!user?._id) return
    
    try {
      setLoading(true)
      const response = await employeeService.getOnboardingStatus(user._id)
      setOnboardingData(response.data)
    } catch (error) {
      console.error('Error fetching onboarding data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteTask = async (taskId) => {
    try {
      await employeeService.completeOnboardingTask(user._id, taskId)
      alert('Task marked as complete!')
      fetchOnboardingData()
    } catch (error) {
      console.error('Error completing task:', error)
      alert('Failed to complete task')
    }
  }

  const getStageDisplay = (stage) => {
    const stages = {
      'pre_joining': { label: 'Pre-Joining', color: 'blue', icon: '📋' },
      'joining_day': { label: 'Joining Day', color: 'green', icon: '🎉' },
      'probation': { label: 'On Probation', color: 'orange', icon: '⏱️' },
      'completed': { label: 'Confirmed', color: 'purple', icon: '✅' }
    }
    return stages[stage] || stages['pre_joining']
  }

  const getDaysRemaining = (endDate) => {
    if (!endDate) return null
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24))
    return days
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-neutral-500">Loading your onboarding information...</p>
        </div>
      </div>
    )
  }

  if (!onboardingData) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-12 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-neutral-800 mb-2">Welcome to the Team!</h2>
          <p className="text-neutral-600">Your onboarding process hasn't started yet. HR will initiate it soon.</p>
        </div>
      </div>
    )
  }

  const stageInfo = getStageDisplay(onboardingData.stage)
  const progressPercentage = ((onboardingData.tasks_completed || 0) / (onboardingData.tasks_total || 1)) * 100

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">My Onboarding Journey</h1>
        <p className="text-neutral-600 mt-1">Track your progress and complete onboarding tasks</p>
      </div>

      {/* Current Stage Banner */}
      <div className={`bg-gradient-to-r from-${stageInfo.color}-50 to-${stageInfo.color}-100 rounded-xl border border-${stageInfo.color}-200 p-6 mb-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{stageInfo.icon}</div>
            <div>
              <p className="text-sm text-neutral-600">Current Stage</p>
              <p className="text-2xl font-bold text-neutral-800">{stageInfo.label}</p>
              {onboardingData.stage === 'pre_joining' && onboardingData.joining_date && (
                <p className="text-sm text-neutral-600 mt-1">
                  Joining on {formatDate(onboardingData.joining_date)}
                </p>
              )}
              {onboardingData.stage === 'probation' && onboardingData.probation_end_date && (
                <p className="text-sm text-neutral-600 mt-1">
                  {getDaysRemaining(onboardingData.probation_end_date)} days remaining
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-neutral-600">Overall Progress</p>
            <p className="text-4xl font-bold text-neutral-800">{Math.round(progressPercentage)}%</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="w-full bg-white rounded-full h-3">
            <div 
              className={`bg-${stageInfo.color}-600 h-3 rounded-full transition-all`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Tasks Completed</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {onboardingData.tasks_completed || 0}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                of {onboardingData.tasks_total || 0} total
              </p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Documents Submitted</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {onboardingData.documents_completed || 0}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                of {onboardingData.documents_total || 0} required
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
          </div>
        </div>

        {onboardingData.stage === 'probation' && (
          <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Performance Rating</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">
                  {onboardingData.performance_rating?.toFixed(1) || '0.0'}
                </p>
                <p className="text-xs text-neutral-500 mt-1">out of 5.0</p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tasks/Checklist */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-neutral-800">
            {onboardingData.stage === 'pre_joining' ? 'Pre-Joining Checklist' :
             onboardingData.stage === 'joining_day' ? 'First Day Tasks' :
             onboardingData.stage === 'probation' ? 'Probation Goals' : 'Tasks'}
          </h2>
          <span className="text-sm text-neutral-500">
            {onboardingData.tasks_completed || 0} / {onboardingData.tasks_total || 0} completed
          </span>
        </div>

        <div className="space-y-3">
          {onboardingData.tasks && onboardingData.tasks.length > 0 ? (
            onboardingData.tasks.map((task, index) => (
              <div
                key={index}
                className={`flex items-center gap-4 p-4 rounded-lg border ${
                  task.completed ? 'bg-green-50 border-green-200' : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                <div className="flex-shrink-0">
                  {task.completed ? (
                    <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </div>
                  ) : (
                    <div className="w-6 h-6 bg-white border-2 border-neutral-300 rounded-full"></div>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${task.completed ? 'text-green-800 line-through' : 'text-neutral-800'}`}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-sm text-neutral-600 mt-1">{task.description}</p>
                  )}
                </div>
                {!task.completed && (
                  <button
                    onClick={() => handleCompleteTask(task.id)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-neutral-500">
              <p>No tasks assigned yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Additional Info based on Stage */}
      {onboardingData.stage === 'probation' && (
        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-orange-200 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-neutral-800 mb-2">Probation Period Information</h3>
              <div className="space-y-2 text-sm text-neutral-700">
                <p><strong>Start Date:</strong> {formatDate(onboardingData.probation_start_date)}</p>
                <p><strong>End Date:</strong> {formatDate(onboardingData.probation_end_date)}</p>
                <p><strong>Status:</strong> <span className="capitalize">{onboardingData.probation_status?.replace(/_/g, ' ')}</span></p>
                <p className="mt-4">
                  Keep up the great work! Your performance is being tracked and you'll receive regular feedback
                  from your manager throughout your probation period.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeeOnboardingPage
