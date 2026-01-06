import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function HRSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()
  
  // Determine current page from URL
  const currentPage = location.pathname.split('/').pop() || 'dashboard'
  // Array of menu items with their properties
  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: 'grid'
    },
    { 
      id: 'employees', 
      label: 'Employees', 
      icon: 'users'
    },
    { 
      id: 'attendance', 
      label: 'Attendance', 
      icon: 'calendar'
    },
    { 
      id: 'leave-management', 
      label: 'Leave Management', 
      icon: 'coffee'
    },
  ]

  // Function to render the correct icon based on type
  const renderIcon = (iconType) => {
    const iconClass = "w-5 h-5"
    
    switch(iconType) {
      case 'grid':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
        )
      case 'users':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        )
      case 'calendar':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        )
      case 'coffee':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
            <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
            <line x1="6" y1="1" x2="6" y2="4"/>
            <line x1="10" y1="1" x2="10" y2="4"/>
            <line x1="14" y1="1" x2="14" y2="4"/>
          </svg>
        )
      case 'logout':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        )
      default:
        return null
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  
  const handleNavigate = (page) => {
    navigate(`/hr/${page}`)
  }

  return (
    <div className="w-64 bg-[#031e3e] border-r border-neutral-100 h-screen flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          {/* Logo icon */}
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg 
              className="w-5 h-5 text-blue-600" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          {/* Logo text */}
          <div>
            <span className="text-lg font-semibold text-white block">Lumina HR</span>
            <span className="text-xs text-white/60">Admin Panel</span>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => handleNavigate(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-colors duration-200 text-left
                 ${currentPage === item.id
                  ? 'bg-white/20 text-white font-medium'
                  : 'text-white/80 hover:bg-white/10'
                 }

                `}
              >
                {renderIcon(item.icon)}
                <span className="text-sm">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Section */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-red-600/20 hover:text-white transition-colors duration-200 text-left"
        >
          {renderIcon('logout')}
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  )
}

export default HRSidebar
