import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'
import { candidateService } from '../../../services/candidateService'
import CandidateEmailBadge from './CandidateEmailBadge'

function CandidateHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const menuRef = useRef(null)
  
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?._id) return
      
      try {
        const response = await candidateService.getProfile(user._id)
        if (response.success) {
          setProfile(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
      }
    }
    
    fetchProfile()
  }, [user])
  
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  // Map routes to page titles
  const pageTitles = {
    '/candidate/dashboard': 'Dashboard',
    '/candidate/jobs': 'Available Jobs',
    '/candidate/applications': 'My Applications', 
    '/candidate/profile': 'My Profile',
    '/candidate/onboarding': 'Onboarding Process'
  }

  // Handle dynamic routes
  const getDynamicPageTitle = () => {
    const pathname = location.pathname
    
    if (pathname.startsWith('/candidate/jobs/') && !pathname.includes('/apply/')) {
      return 'Job Details'
    }
    if (pathname.includes('/apply/')) {
      return 'Job Application'
    }
    
    return pageTitles[pathname] || 'Candidate Portal'
  }

  const currentPageTitle = getDynamicPageTitle()
  
  const handleProfileClick = () => {
    navigate('/candidate/profile')
    setShowProfileMenu(false)
  }
  
  return (
    <header className="bg-white border-b border-neutral-100 px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Page Title */}
        <h1 className="text-2xl font-semibold text-neutral-800">{currentPageTitle}</h1>

        {/* Right Section: Email Badge + User Profile */}
        <div className="flex items-center gap-4">
          {/* Email Notification Badge */}
          <CandidateEmailBadge />
          
          {/* User Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center hover:shadow-md transition-shadow"
            >
              <span className="text-white font-medium text-sm">
                {(profile?.full_name || user?.full_name || 'C')
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </span>
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-neutral-200 py-2 z-50">
                {/* User Info Section */}
                <div className="px-4 py-3 border-b border-neutral-200">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {(profile?.full_name || user?.full_name || 'C')
                          .split(' ')
                          .map(n => n[0])
                          .join('')
                          .toUpperCase()
                          .slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-800">
                        {profile?.full_name || user?.full_name || 'Candidate'}
                      </p>
                      <p className="text-xs text-neutral-500">{user?.email || ''}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleProfileClick}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 transition text-left"
                >
                  <svg className="w-5 h-5 text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span className="text-neutral-700">View Profile</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default CandidateHeader
