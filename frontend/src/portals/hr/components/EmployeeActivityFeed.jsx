import React, { useState, useEffect } from 'react'
import { FileText, Clock, CheckCircle, AlertCircle, LogOut, User } from 'lucide-react'
import { hrService } from '../../../services/hrService'

export default function EmployeeActivityFeed() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchActivities()
    // Refresh every 30 seconds
    const interval = setInterval(fetchActivities, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchActivities = async () => {
    try {
      setLoading(true)
      const response = await hrService.getEmployeeActivities(0, 15)
      // The API response has structure: { data: { activities: [...], total, skip, limit } }
      const activities = response.data?.activities || []
      setActivities(activities)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (activityType) => {
    const iconProps = { className: 'w-5 h-5' }
    switch (activityType) {
      case 'leave_request':
        return <Clock {...iconProps} className='w-5 h-5 text-blue-600' />
      case 'document_upload':
        return <FileText {...iconProps} className='w-5 h-5 text-green-600' />
      case 'onboarding_update':
        return <CheckCircle {...iconProps} className='w-5 h-5 text-purple-600' />
      case 'resignation':
        return <LogOut {...iconProps} className='w-5 h-5 text-red-600' />
      case 'profile_update':
        return <User {...iconProps} className='w-5 h-5 text-orange-600' />
      default:
        return <AlertCircle {...iconProps} className='w-5 h-5 text-gray-600' />
    }
  }

  const getActivityColor = (activityType) => {
    switch (activityType) {
      case 'leave_request':
        return 'bg-blue-50 border-blue-200'
      case 'document_upload':
        return 'bg-green-50 border-green-200'
      case 'onboarding_update':
        return 'bg-purple-50 border-purple-200'
      case 'resignation':
        return 'bg-red-50 border-red-200'
      case 'profile_update':
        return 'bg-orange-50 border-orange-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getActivityLabel = (activityType) => {
    const labels = {
      leave_request: 'Leave Request',
      document_upload: 'Document Upload',
      onboarding_update: 'Onboarding Update',
      resignation: 'Resignation',
      profile_update: 'Profile Update'
    }
    return labels[activityType] || activityType
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date

    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  if (loading && activities.length === 0) {
    return (
      <div className='flex justify-center items-center py-8'>
        <div className='text-gray-500'>Loading employee activities...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='bg-red-50 border border-red-200 rounded-lg p-4 text-red-700'>
        <p className='font-semibold'>Error loading activities</p>
        <p className='text-sm'>{error}</p>
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className='text-center py-8 text-gray-500'>
        <p>No employee activities yet</p>
      </div>
    )
  }

  return (
    <div className='space-y-3'>
      {activities.map((activity, index) => (
        <div
          key={activity._id || index}
          className={`border rounded-lg p-4 ${getActivityColor(activity.activity_type)} transition-all hover:shadow-md`}
        >
          <div className='flex items-start gap-3'>
            <div className='flex-shrink-0 mt-1'>
              {getActivityIcon(activity.activity_type)}
            </div>
            <div className='flex-1 min-w-0'>
              <div className='flex items-center justify-between gap-2 flex-wrap'>
                <div>
                  <p className='font-semibold text-gray-900'>
                    {activity.employee_name || 'Employee'}
                  </p>
                  <p className='text-sm text-gray-600'>
                    {getActivityLabel(activity.activity_type)}
                  </p>
                </div>
                <span className='text-xs text-gray-500 whitespace-nowrap'>
                  {formatTime(activity.timestamp)}
                </span>
              </div>
              {activity.description && (
                <p className='text-sm text-gray-700 mt-2'>{activity.description}</p>
              )}
              {activity.status && (
                <div className='mt-2'>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      activity.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : activity.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : activity.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
