import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

// Styles for hiding scrollbar
const scrollbarHideStyle = `
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`

function HRSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()
  
  // Determine current page from URL
  const currentPage = location.pathname.split('/').pop() || 'dashboard'
  
  // Function to check if menu item is active
  const isMenuItemActive = (item) => {
    if (item.path) {
      return location.pathname === item.path
    }
    return currentPage === item.id
  }
  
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
      id: 'candidates', 
      label: 'Candidates', 
      icon: 'user-check'
    },
    { 
      id: 'onboarding-management', 
      label: 'Onboarding Management', 
      icon: 'clipboard-check',
      path: '/hr/candidates/onboarding'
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
    { 
      id: 'payroll', 
      label: 'Payroll', 
      icon: 'dollar'
    },
    { 
      id: 'salary-structure', 
      label: 'Salary Structure', 
      icon: 'layers'
    },
    { 
      id: 'payslips', 
      label: 'Payslips', 
      icon: 'receipt'
    },
    { 
      id: 'performance', 
      label: 'Performance', 
      icon: 'trending-up'
    },
    { 
      id: 'job-postings', 
      label: 'Job Postings', 
      icon: 'briefcase'
    },
    { 
      id: 'applications', 
      label: 'Applications', 
      icon: 'file-text'
    },
    { 
      id: 'offboarding', 
      label: 'Exit & Offboarding', 
      icon: 'log-out'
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
      case 'user-check':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="8.5" cy="7" r="4"/>
            <polyline points="17 11 19 13 23 9"/>
          </svg>
        )
      case 'clipboard-check':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
            <path d="M9 12l2 2 4-4"/>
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
      case 'briefcase':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        )
      case 'file-text':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        )
      case 'dollar':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        )
      case 'layers':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
        )
      case 'receipt':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-18a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18l4-3 4 3 4-3 4 3z"/>
            <line x1="8" y1="9" x2="16" y2="9"/>
            <line x1="8" y1="13" x2="16" y2="13"/>
          </svg>
        )
      case 'trending-up':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
            <polyline points="17 6 23 6 23 12"/>
          </svg>
        )
      case 'log-out':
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
    <>
      <style>{scrollbarHideStyle}</style>
      <div className="w-75 border-r border-neutral-100 h-screen flex flex-col overflow-x-hidden" style={{backgroundColor: '#000116'}}>
      {/* Logo Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          {/* Logo icon */}
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{backgroundColor: '#000116'}}>
            <svg 
              className="w-5 h-5" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{color: '#000116'}}
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          {/* Logo text */}
          <div>
            <span className="text-lg font-semibold text-white block">BHOOMI'S HRMS</span>
            <span className="text-xs text-white/60">Admin Panel</span>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-4 overflow-y-auto scrollbar-hide">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => item.path ? navigate(item.path) : handleNavigate(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-2.5 rounded-lg
                  transition-all duration-200 text-left
                  ${isMenuItemActive(item)
                    ? 'bg-white/20 text-white font-semibold shadow-sm border border-white/20'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                  {renderIcon(item.icon)}
                </span>
                <span className="text-sm font-medium flex-1">{item.label}</span>
              </button>
              {item.submenu && (
                <ul className="mt-1 ml-4 space-y-1">
                  {item.submenu.map((subitem) => (
                    <li key={subitem.id}>
                      <button
                        onClick={() => navigate(subitem.path)}
                        className={`
                          w-full text-sm px-3 py-2 rounded-lg transition-all duration-200 text-left
                          ${location.pathname === subitem.path
                            ? 'bg-white/15 text-white font-semibold border border-white/10'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                          }
                        `}
                      >
                        {subitem.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Section */}
      <div className="px-4 py-4 border-t border-white/10" style={{backgroundColor: '#000116'}}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200 text-left"
        >
          <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
            {renderIcon('log-out')}
          </span>
          <span className="text-sm font-medium flex-1">Logout</span>
        </button>
      </div>
    </div>
    </>
  )
}

export default HRSidebar
