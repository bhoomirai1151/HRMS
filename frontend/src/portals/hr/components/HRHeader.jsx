import { useLocation } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function HRHeader() {
  const location = useLocation()
  const { user } = useAuth()
  
  // Determine page title from URL
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop()
    const titles = {
      'dashboard': 'Dashboard',
      'employees': 'Employees',
      'attendance': 'Attendance',
      'leave-management': 'Leave Management'
    }
    return titles[path] || 'Dashboard'
  }
  
  const pageTitle = getPageTitle()
  return (
    <header className="bg-white border-b border-neutral-100 px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Page Title - now dynamic */}
        <h1 className="text-2xl font-semibold text-neutral-800">{pageTitle}</h1>

        {/* User Profile Section */}
        <div className="flex items-center gap-3">
          {/* User Info */}
          <div className="text-right">
            <p className="text-sm font-medium text-neutral-800">Sarah Jenning</p>
            <p className="text-xs text-neutral-400">HR Manager</p>
          </div>

          {/* User Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center">
            <span className="text-white font-medium text-sm">SJ</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default HRHeader