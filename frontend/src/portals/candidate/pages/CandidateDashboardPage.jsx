import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'
import { candidateService } from '../../../services/candidateService'

function CandidateDashboardPage() {
  const { onNavigate } = useOutletContext()
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  
  useEffect(() => {
    const fetchApplications = async () => {
      if (!user?._id) {
        setIsLoading(false)
        return
      }
      
      try {
        setIsLoading(true)
        setError(null)
        const response = await candidateService.getApplications(user._id)
        if (response.success) {
          setApplications(response.data.applications || [])
        }
      } catch (error) {
        console.error('Failed to fetch applications:', error)
        setError(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchApplications()
  }, [user])
  
  // Calculate stats
  const totalApplications = applications.length
  const activeApplications = applications.filter(app => 
    app.status === 'pending' || app.status === 'reviewing'
  ).length
  const shortlisted = applications.filter(app => app.status === 'shortlisted').length
  const interviews = applications.filter(app => app.status === 'interview').length
  const offered = applications.filter(app => app.status === 'offered').length
  
  const getStatusBadge = (status) => {
    const badges = {
      'pending': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
      'reviewing': 'bg-blue-50 text-blue-700 border border-blue-200',
      'shortlisted': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
      'interview': 'bg-purple-50 text-purple-700 border border-purple-200',
      'offered': 'bg-green-50 text-green-700 border border-green-200',
      'rejected': 'bg-red-50 text-red-700 border border-red-200',
      'withdrawn': 'bg-gray-50 text-gray-700 border border-gray-200'
    }
    return badges[status] || 'bg-gray-50 text-gray-700 border border-gray-200'
  }
  
  const formatStatusText = (status) => {
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown'
  }

  const getStatusIcon = (status) => {
    const icons = {
      'pending': '⏳',
      'reviewing': '📋',
      'shortlisted': '⭐',
      'interview': '🎯',
      'offered': '🎉',
      'rejected': '❌',
      'withdrawn': '↩️'
    }
    return icons[status] || '📄'
  }
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#000116]"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-red-500">Error: {error}</div>
      </div>
    )
  }
  
  // Get recent applications (last 3)
  const recentApplications = applications.slice(0, 3)
  
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg p-6 border border-neutral-200 shadow-lg">
        <h1 className="text-2xl font-bold mb-2 text-neutral-800">Welcome back, {user?.full_name || 'Candidate'}! 👋</h1>
        <p className="text-neutral-600">Track your job applications and explore new opportunities</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Applications */}
        <div className="bg-white rounded-lg p-5 border border-neutral-200 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600 font-medium">Total Applications</p>
              <p className="text-3xl font-bold text-[#000116] mt-2">{totalApplications}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Active/Under Review */}
        <div className="bg-white rounded-lg p-5 border border-neutral-200 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600 font-medium">Under Review</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{activeApplications}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Shortlisted */}
        <div className="bg-white rounded-lg p-5 border border-neutral-200 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600 font-medium">Shortlisted</p>
              <p className="text-3xl font-bold text-indigo-600 mt-2">{shortlisted}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Interviews */}
        <div className="bg-white rounded-lg p-5 border border-neutral-200 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600 font-medium">Interviews</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{interviews}</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-neutral-200 shadow-md">
          <div className="p-5 border-b border-neutral-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-800">Recent Applications</h2>
              <button 
                onClick={() => onNavigate('applications')}
                className="text-sm text-[#000116] hover:text-[#000116]/80 font-medium"
              >
                View All →
              </button>
            </div>
          </div>
          <div className="p-5">
            {applications.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <p className="text-neutral-600 mb-4">No applications yet</p>
                <button 
                  onClick={() => onNavigate('jobs')} 
                  className="px-6 py-2 bg-[#000116] text-white rounded-lg hover:bg-[#000116]/90 transition-colors"
                >
                  Browse Jobs
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div 
                    key={app._id} 
                    className="p-4 border border-neutral-200 rounded-lg hover:border-[#000116] hover:shadow-sm transition-all cursor-pointer group" 
                    onClick={() => onNavigate('applications')}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-neutral-800 group-hover:text-[#000116]">
                            {app.job?.title || 'Job Position'}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded ${getStatusBadge(app.status)}`}>
                            {getStatusIcon(app.status)} {formatStatusText(app.status)}
                          </span>
                        </div>
                        <p className="text-sm text-neutral-600">
                          {app.job?.department || 'Department'} • {app.job?.location || 'Location'}
                        </p>
                        <p className="text-xs text-neutral-500 mt-2">
                          Applied {new Date(app.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <svg className="w-5 h-5 text-neutral-400 group-hover:text-[#000116] transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Interviews */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-md">
            <div className="p-5 border-b border-neutral-200">
              <h2 className="text-lg font-semibold text-neutral-800">Quick Actions</h2>
            </div>
            <div className="p-5 space-y-3">
              <button
                onClick={() => onNavigate('jobs')}
                className="w-full flex items-center gap-3 p-4 bg-[#000116] text-white rounded-lg hover:bg-[#000116]/90 transition-colors"
                style={{ boxShadow: '0 4px 12px rgba(3, 30, 62, 0.15)' }}
              >
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium">Browse Jobs</p>
                  <p className="text-xs text-white/70">Find your next opportunity</p>
                </div>
              </button>

              <button
                onClick={() => onNavigate('profile')}
                className="w-full flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:border-[#000116] hover:bg-neutral-50 transition-colors shadow-sm hover:shadow-md"
              >
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-neutral-800">Update Profile</p>
                  <p className="text-xs text-neutral-600">Keep your info current</p>
                </div>
              </button>

              <button
                onClick={() => onNavigate('applications')}
                className="w-full flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:border-[#000116] hover:bg-neutral-50 transition-colors shadow-sm hover:shadow-md"
              >
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
                  </svg>
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-neutral-800">Track Applications</p>
                  <p className="text-xs text-neutral-600">Monitor your progress</p>
                </div>
              </button>
            </div>
          </div>

          {/* Upcoming Interviews */}
          {interviews > 0 && (
            <div className="bg-white rounded-lg border border-neutral-200 shadow-md">
              <div className="p-5 border-b border-neutral-200">
                <h2 className="text-lg font-semibold text-neutral-800">Upcoming Interviews</h2>
              </div>
              <div className="p-5 space-y-3">
                {applications.filter(app => app.status === 'interview').slice(0, 2).map(app => (
                  <div key={app._id} className="p-4 bg-purple-50 rounded-lg border border-purple-200 shadow-sm">
                    <h3 className="font-semibold text-neutral-800 mb-2">{app.job?.title || 'Job Position'}</h3>
                    <p className="text-sm text-neutral-600 mb-3">{app.job?.department || 'Department'}</p>
                    <div className="flex items-center gap-2 text-xs text-neutral-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg>
                      <span>Details to be shared</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CandidateDashboardPage
