import { useState, useEffect } from 'react'
import performanceService from '../../../services/performanceService'
import HRGoalsTab from '../components/HRGoalsTab'
import HRAppraisalsTab from '../components/HRAppraisalsTab'
import HRManagerReviewsTab from '../components/HRManagerReviewsTab'

function HRPerformancePage() {
  const [activeTab, setActiveTab] = useState('goals')
  const [stats, setStats] = useState({
    totalGoals: 0,
    completedGoals: 0,
    totalAppraisals: 0,
    totalReviews: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    // Fetch all goals
    const goalsResponse = await performanceService.getAllGoals()
    if (goalsResponse.success) {
      const completed = goalsResponse.data.filter(g => g.status === 'completed').length
      setStats(prev => ({
        ...prev,
        totalGoals: goalsResponse.data.length,
        completedGoals: completed
      }))
    }

    // Fetch all appraisals
    const appraisalsResponse = await performanceService.getAllAppraisals()
    if (appraisalsResponse.success) {
      setStats(prev => ({
        ...prev,
        totalAppraisals: appraisalsResponse.data.length
      }))
    }

    // Fetch all manager reviews
    const reviewsResponse = await performanceService.getAllManagerReviews()
    if (reviewsResponse.success) {
      setStats(prev => ({
        ...prev,
        totalReviews: reviewsResponse.data.length
      }))
    }
  }

  const tabs = [
    { id: 'goals', name: 'Goal Setting', icon: '🎯' },
    { id: 'appraisals', name: 'Appraisals', icon: '⭐' },
    { id: 'reviews', name: 'Manager Reviews', icon: '📝' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Performance Management</h1>
        <p className="text-neutral-600 mt-1">Track employee goals, conduct appraisals, and manage performance reviews</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-neutral-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Total Goals</p>
              <p className="text-2xl font-bold text-neutral-800 mt-1">{stats.totalGoals}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-neutral-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Completed Goals</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{stats.completedGoals}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-neutral-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Total Appraisals</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{stats.totalAppraisals}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">⭐</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-neutral-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Manager Reviews</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{stats.totalReviews}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📝</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-neutral-200">
        <div className="border-b border-neutral-200">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-[#031e3e] text-[#031e3e]'
                    : 'border-transparent text-neutral-600 hover:text-neutral-800 hover:border-neutral-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'goals' && <HRGoalsTab onUpdate={fetchStats} />}
          {activeTab === 'appraisals' && <HRAppraisalsTab onUpdate={fetchStats} />}
          {activeTab === 'reviews' && <HRManagerReviewsTab onUpdate={fetchStats} />}
        </div>
      </div>
    </div>
  )
}

export default HRPerformancePage
