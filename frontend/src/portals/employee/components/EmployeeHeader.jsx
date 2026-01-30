import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'
import NotificationBell from './NotificationBell'

function EmployeeHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?._id) return
      
      try {
        const response = await employeeService.getProfile(user._id)
        if (response.success) {
          setProfile(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
      }
    }
    
    fetchProfile()
  }, [user])
  
  const getPageTitle = () => {
    const path = location.pathname
    const titles = {
      '/employee/dashboard': 'My Dashboard',
      '/employee/profile': 'My Profile',
      '/employee/leaves': 'Leaves',
      '/employee/attendance': 'Attendance',
      '/employee/documents': 'Documents',
      '/employee/onboarding': 'My Onboarding Journey',
      '/employee/payslips': 'My Payslips',
      '/employee/performance': 'My Performance',
      '/employee/resignation': 'Exit & Offboarding'
    }
    return titles[path] || 'Dashboard'
  }
  
  const pageTitle = getPageTitle()
  return (
    <header className="bg-white border-b border-neutral-100 px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Page Title */}
        <h1 className="text-2xl font-semibold text-neutral-800">{pageTitle}</h1>

        {/* Right Section: Notifications + User Profile */}
        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <NotificationBell />
          
          {/* User Profile Section */}
          <div 
            className="flex items-center gap-3 cursor-pointer hover:bg-neutral-50 rounded-lg px-3 py-2 transition-colors"
            onClick={() => navigate('/employee/profile')}
          >
            {/* User Info */}
            <div className="text-right">
              <p className="text-sm font-medium text-neutral-800">{profile?.full_name || user?.full_name || 'Employee'}</p>
              <p className="text-xs text-neutral-400">{profile?.position || 'Employee'}</p>
            </div>

            {/* User Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center">
              <span className="text-white font-medium text-sm">
                {(profile?.full_name || user?.full_name || 'E').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default EmployeeHeader
