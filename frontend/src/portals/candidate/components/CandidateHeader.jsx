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
  
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop()
    const titles = {
      'dashboard': 'Dashboard',
      'jobs': 'Available Jobs',
      'applications': 'My Applications',
      'profile': 'My Profile'
    }
    return titles[path] || 'Candidate Portal'
  }
  
  const handleProfileClick = () => {
    navigate('/candidate/profile')
    setShowProfileMenu(false)
  }
  
  const pageTitle = getPageTitle()
  
  return (
    <header className="bg-white border-b border-neutral-100 px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Page Title */}
        <h1 className="text-2xl font-semibold text-neutral-800">{pageTitle}</h1>

        {/* Right Section: Email Badge + User Profile */}
        <div className="flex items-center gap-4">
          {/* Email Notification Badge */}
          <CandidateEmailBadge />
          
          {/* User Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 hover:bg-neutral-50 rounded-lg px-3 py-2 transition"
            >
              <div className="text-right">
                <p className="text-sm font-medium text-neutral-800">
                  {profile?.full_name || user?.full_name || 'Candidate'}
                </p>
                <p className="text-xs text-neutral-500">{user?.email || ''}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {(profile?.full_name || user?.full_name || 'C')
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </span>
              </div>
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-neutral-200 py-2 z-50">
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
