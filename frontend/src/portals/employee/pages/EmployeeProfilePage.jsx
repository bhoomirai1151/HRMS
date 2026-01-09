import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'

function EmployeeProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    department: '',
    position: ''
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?._id) return
      
      try {
        setIsLoading(true)
        const response = await employeeService.getProfile(user._id)
        if (response.success) {
          setProfile(response.data)
          setFormData({
            full_name: response.data.full_name || '',
            email: response.data.email || '',
            phone: response.data.phone || '',
            department: response.data.department || '',
            position: response.data.position || ''
          })
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchProfile()
  }, [user])

  const handleEditClick = () => {
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        department: profile.department || '',
        position: profile.position || ''
      })
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    
    try {
      const response = await employeeService.updateProfile({
        employee_id: user._id,
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        department: formData.department,
        position: formData.position
      })
      
      if (response.success) {
        alert('Profile updated successfully!')
        setProfile(response.data)
        setIsEditing(false)
        
        // Update user in session storage if name or email changed
        if (formData.full_name !== user.full_name || formData.email !== user.email) {
          const updatedUser = {
            ...user,
            full_name: formData.full_name,
            email: formData.email
          }
          sessionStorage.setItem('user', JSON.stringify(updatedUser))
          window.location.reload() // Reload to update header
        }
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
      alert(error.message || 'Failed to update profile. Please try again.')
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      alert('Password must be at least 6 characters long')
      return
    }

    try {
      const response = await employeeService.changePassword({
        employee_id: user._id,
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword
      })

      if (response.success) {
        alert('Password changed successfully!')
        setIsChangingPassword(false)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      }
    } catch (error) {
      console.error('Failed to change password:', error)
      alert(error.message || 'Failed to change password. Please try again.')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  }

  const getInitials = (name) => {
    if (!name) return 'E'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-neutral-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-2">My Profile</h2>
          <p className="text-neutral-500">View and manage your personal information</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8">
          {/* Profile Header */}
          <div className="flex items-center gap-6 pb-6 border-b border-neutral-100 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center">
              <span className="text-white font-semibold text-3xl">{getInitials(profile?.full_name || user?.full_name)}</span>
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-neutral-800">{profile?.full_name || user?.full_name || 'Employee'}</h3>
              <p className="text-neutral-500 mt-1">{profile?.position || 'Employee'}</p>
              <p className="text-sm text-neutral-400 mt-1">Email: {profile?.email || user?.email}</p>
            </div>
          </div>

          {/* Personal Information */}
          {isEditing ? (
            <form onSubmit={handleSaveProfile}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Position</label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Date of Joining</label>
                  <p className="text-neutral-800 py-2">{formatDate(profile?.hire_date)}</p>
                </div>
              </div>

              {/* Save/Cancel Buttons */}
              <div className="border-t border-neutral-100 pt-6 mt-6 flex gap-4">
                <button type="submit" className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors">
                  Save Changes
                </button>
                <button type="button" onClick={handleCancelEdit} className="px-6 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Email Address</label>
                  <p className="text-neutral-800">{profile?.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Phone Number</label>
                  <p className="text-neutral-800">{profile?.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Department</label>
                  <p className="text-neutral-800">{profile?.department || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Position</label>
                  <p className="text-neutral-800">{profile?.position || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Date of Joining</label>
                  <p className="text-neutral-800">{formatDate(profile?.hire_date)}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-neutral-100 pt-6 mt-6 flex gap-4">
                <button onClick={handleEditClick} className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors">
                  Edit Profile
                </button>
                <button onClick={() => setIsChangingPassword(true)} className="px-6 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors">
                  Change Password
                </button>
              </div>
            </>
          )}
        </div>

        {/* Change Password Modal */}
        {isChangingPassword && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
              <h3 className="text-xl font-semibold text-neutral-800 mb-6">Change Password</h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    required
                    minLength={6}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-600 mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    required
                    minLength={6}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="submit" className="flex-1 px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors">
                    Change Password
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsChangingPassword(false)
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                    }}
                    className="flex-1 px-6 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeProfilePage
