import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { hrService } from '../../../services/hrService'

function HROnboardingPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    preJoining: 0,
    joiningToday: 0,
    onProbation: 0,
    completedOnboarding: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOnboardingStats()
  }, [])

  const fetchOnboardingStats = async () => {
    try {
      setLoading(true)
      const response = await hrService.getOnboardingStats()
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching onboarding stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const modules = [
    {
      id: 'pre-joining',
      title: 'Pre-Joining',
      description: 'Manage candidates who have accepted offers and are preparing to join',
      icon: 'document',
      color: 'blue',
      count: stats.preJoining,
      path: '/hr/onboarding/pre-joining'
    },
    {
      id: 'joining-day',
      title: 'Joining Day',
      description: 'Track employees joining today and manage their first-day experience',
      icon: 'user-plus',
      color: 'green',
      count: stats.joiningToday,
      path: '/hr/onboarding/joining-day'
    },
    {
      id: 'probation',
      title: 'Probation Tracking',
      description: 'Monitor employees on probation and track their performance',
      icon: 'clock',
      color: 'orange',
      count: stats.onProbation,
      path: '/hr/onboarding/probation'
    }
  ]

  const renderIcon = (iconType, color) => {
    const iconClass = "w-8 h-8"
    const colorMap = {
      blue: 'text-blue-600',
      green: 'text-green-600',
      orange: 'text-orange-600',
      purple: 'text-purple-600'
    }
    
    switch(iconType) {
      case 'document':
        return (
          <svg className={`${iconClass} ${colorMap[color]}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        )
      case 'user-plus':
        return (
          <svg className={`${iconClass} ${colorMap[color]}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="8.5" cy="7" r="4"/>
            <line x1="20" y1="8" x2="20" y2="14"/>
            <line x1="23" y1="11" x2="17" y2="11"/>
          </svg>
        )
      case 'clock':
        return (
          <svg className={`${iconClass} ${colorMap[color]}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Onboarding Management</h1>
        <p className="text-neutral-600 mt-1">Manage employee onboarding from offer acceptance to probation completion</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Pre-Joining</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{stats.preJoining}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Joining Today</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{stats.joiningToday}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <line x1="20" y1="8" x2="20" y2="14"/>
                <line x1="23" y1="11" x2="17" y2="11"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">On Probation</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{stats.onProbation}</p>
            </div>
            <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Completed</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">{stats.completedOnboarding}</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {modules.map((module) => (
          <div
            key={module.id}
            onClick={() => navigate(module.path)}
            className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 hover:shadow-lg transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-16 h-16 bg-${module.color}-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                {renderIcon(module.icon, module.color)}
              </div>
              <span className={`px-4 py-1 bg-${module.color}-100 text-${module.color}-700 rounded-full text-sm font-medium`}>
                {module.count}
              </span>
            </div>
            <h3 className="text-lg font-bold text-neutral-800 mb-2">{module.title}</h3>
            <p className="text-sm text-neutral-600 mb-4">{module.description}</p>
            <button className={`text-${module.color}-600 hover:text-${module.color}-700 text-sm font-medium flex items-center gap-2 group-hover:gap-3 transition-all`}>
              Manage
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-neutral-800 mb-2">Need Help with Onboarding?</h3>
            <p className="text-sm text-neutral-600">
              View our comprehensive onboarding guide to streamline the process
            </p>
          </div>
          <button className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors border border-blue-200">
            View Guide
          </button>
        </div>
      </div>
    </div>
  )
}

export default HROnboardingPage
