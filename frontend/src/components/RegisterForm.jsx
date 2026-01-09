import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../services/authService'

function RegisterForm() {
  const navigate = useNavigate()
  
  // State for form fields
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'employee',
  })
  
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!formData.full_name || !formData.email || !formData.password || !formData.confirm_password) {
      setError('Please fill in all fields')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }

    setIsLoading(true)

    try {
      const response = await authService.register({
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        role: formData.role,
      })

      if (response.success) {
        // Success - redirect to login
        navigate('/login', {
          state: {
            message: 'Registration successful! Please login with your credentials.',
            email: formData.email,
          }
        })
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Form container */}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Error Message */}
        {error && (
          <div className="p-3 mb-5 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Full Name Input Field */}
        <div>
          <label 
            htmlFor="full_name" 
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Full Name
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChange={handleInputChange}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Email Input Field */}
        <div>
          <label 
            htmlFor="email" 
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleInputChange}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Password Input Field */}
        <div>
          <label 
            htmlFor="password" 
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleInputChange}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-neutral-500 mt-1">Min. 6 characters</p>
        </div>

        {/* Confirm Password Input Field */}
        <div>
          <label 
            htmlFor="confirm_password" 
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Confirm Password
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            placeholder="••••••••"
            value={formData.confirm_password}
            onChange={handleInputChange}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Role Selection */}
        <div>
          <label 
            htmlFor="role" 
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Role
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 bg-white
                       focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          >
            <option value="employee">Employee</option>
            <option value="hr">HR</option>
            <option value="candidate">Candidate</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 
                     rounded-md transition-colors duration-200
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      {/* Already have account link */}
      <div className="mt-6 text-center">
        <p className="text-neutral-600 text-sm">
          Already have an account?{' '}
          <Link 
            to="/login" 
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterForm
