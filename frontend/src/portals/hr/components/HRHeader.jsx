import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function HRHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  // Map routes to page titles
  const pageTitles = {
    '/hr/dashboard': 'Dashboard',
    '/hr/employees': 'Employees',
    '/hr/attendance': 'Attendance',
    '/hr/leave-management': 'Leave Management',
    '/hr/payroll': 'Payroll Management',
    '/hr/applications': 'Job Applications',
    '/hr/candidates': 'Candidate Management',
    '/hr/job-postings': 'Job Postings',
    '/hr/onboarding': 'Onboarding Management',
    '/hr/onboarding/joining-day': 'Joining Day Management',
    '/hr/onboarding/pre-joining': 'Pre-Joining Management',
    '/hr/onboarding/probation': 'Probation Tracking',
    '/hr/statutory-compliance': 'Statutory Compliance',
    '/hr/profile': 'My Profile',
    '/hr/settings': 'Settings',
    '/hr/payslips': 'Payslips',
    '/hr/performance': 'Performance Management',
    '/hr/salary-structure': 'Salary Structures',
    '/hr/candidates/onboarding': 'Candidate Onboarding Management',
    '/hr/resignation': 'Resignation Submission',
    '/hr/offboarding': 'Exit & Offboarding Management',
    '/hr/settlement': 'Final Settlement',
    '/hr/experience-letter': 'Experience Letter'
  }

  const currentPageTitle = pageTitles[location.pathname] || 'HR Portal'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleProfileClick = () => {
    navigate('/hr/profile')
  }

  const handleSettingsClick = () => {
    navigate('/hr/settings')
  }
  
  return (
    <header className="bg-white border-b border-neutral-100 px-8 py-4">
      <div className="flex items-center justify-between mb-4">
        {/* Page Title on Left */}
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">{currentPageTitle}</h1>
        </div>

        {/* User Profile Section on Right */}
        <div className="flex items-center gap-3 relative">
          {/* User Info */}
          <div className="text-right">
            <p className="text-sm font-medium text-neutral-800">{user?.full_name || 'User'}</p>
            <p className="text-xs text-neutral-400">{user?.role === 'hr' ? 'HR Manager' : 'Employee'}</p>
          </div>

          {/* User Avatar - clickable */}
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
          >
            <span className="text-white font-medium text-sm">
              {user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
            </span>
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 bg-white border border-neutral-200 rounded-lg shadow-lg z-50 w-48">
              <div className="p-4 border-b border-neutral-100">
                <p className="text-sm font-medium text-neutral-800">{user?.full_name || 'User'}</p>
                <p className="text-xs text-neutral-500">{user?.email || 'user@example.com'}</p>
              </div>
              
              <button
                onClick={() => {
                  handleProfileClick()
                  setShowProfileMenu(false)
                }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-50 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span className="text-sm text-neutral-700">My Profile</span>
              </button>

              <button
                onClick={() => {
                  handleSettingsClick()
                  setShowProfileMenu(false)
                }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-50 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"/>
                </svg>
                <span className="text-sm text-neutral-700">Settings</span>
              </button>

              <div className="border-t border-neutral-100">
                <button
                  onClick={() => {
                    handleLogout()
                    setShowProfileMenu(false)
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-red-50 transition-colors flex items-center gap-2 text-red-600"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  <span className="text-sm font-medium">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default HRHeader
