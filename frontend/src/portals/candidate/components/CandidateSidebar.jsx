import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function CandidateSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()
  
  const currentPage = location.pathname.split('/').pop() || 'dashboard'
  
  const handleNavigate = (page) => {
    navigate(`/candidate/${page}`)
  }
  
  const handleLogout = () => {
    logout()
    navigate('/candidate/login')
  }

  // Array of menu items
  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: 'home'
    },
    { 
      id: 'jobs', 
      label: 'Available Jobs', 
      icon: 'briefcase'
    },
    { 
      id: 'applications', 
      label: 'My Applications', 
      icon: 'file-text'
    },
    { 
      id: 'onboarding', 
      label: 'Onboarding', 
      icon: 'clipboard-check'
    },
  ]

  // Function to render icons
  const renderIcon = (iconType) => {
    const iconClass = "w-5 h-5"
    
    switch(iconType) {
      case 'home':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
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
      case 'clipboard-check':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
            <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z"/>
            <path d="M9 13l2 2 4-4"/>
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="w-64 bg-[#000116] border-r border-neutral-100 h-screen flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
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
          <div>
            <span className="text-lg font-semibold text-white block">BHOOMI'S HRMS</span>
            <span className="text-xs text-white/60">Candidate Portal</span>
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
                    ? 'bg-white/25 text-white font-semibold shadow-sm border border-white/30' 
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

      {/* Logout Button at Footer */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/10 transition-colors duration-200 text-left"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  )
}

export default CandidateSidebar
