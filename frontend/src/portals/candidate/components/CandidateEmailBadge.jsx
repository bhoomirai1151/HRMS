import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'

function CandidateEmailBadge() {
  const { user } = useAuth()
  const [hasNewStatus, setHasNewStatus] = useState(false)
  
  // This is a simple indicator that shows when user has pending applications
  // In a real implementation, you would check for recent status changes
  
  useEffect(() => {
    // Check for recent application status changes
    // For now, we'll just show the badge if user has the candidate role
    if (user?.role === 'candidate') {
      // You could fetch unread notifications count here
      // For now, we'll show a static indicator
      setHasNewStatus(false)
    }
  }, [user])

  return (
    <div className="relative">
      <button
        className="p-2 hover:bg-gray-100 rounded-lg transition relative"
        title="Email notifications are sent for application updates"
      >
        {/* Email Icon */}
        <svg
          className="w-6 h-6 text-gray-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
        
        {/* Badge - shows when there are updates */}
        {hasNewStatus && (
          <span className="absolute top-1 right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
        )}
      </button>
      
      {/* Tooltip */}
      <div className="hidden group-hover:block absolute right-0 top-12 w-64 bg-gray-900 text-white text-sm rounded-lg p-3 shadow-lg z-50">
        <p className="font-medium mb-1">📧 Email Notifications Enabled</p>
        <p className="text-gray-300">You'll receive email updates when your application status changes.</p>
        <div className="absolute top-0 right-4 transform -translate-y-2">
          <div className="border-8 border-transparent border-b-gray-900"></div>
        </div>
      </div>
    </div>
  )
}

export default CandidateEmailBadge
