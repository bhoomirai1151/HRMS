import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../shared/hooks/useAuth'
import { authService } from '../services/authService'
import { validateCredentials } from '../shared/utils/auth'

function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  // State to store what user types in the inputs
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Function that runs when user clicks "Sign In" button
  const handleSubmit = async (e) => {
    e.preventDefault() // Prevents page from refreshing
    setError('')
    
    // Check if both fields are filled
    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }

    setIsLoading(true)
    
    try {
      // Try backend API first
      const response = await authService.login({ email, password })
      
      // Check if response has data
      if (!response || !response.data) {
        throw new Error('Invalid response from server')
      }
      
      const { access_token, refresh_token, user } = response.data
      
      // Store tokens
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)
      
      // Get user info from response
      if (!user || !user.role) {
        throw new Error('Invalid user data received')
      }
      
      const role = user.role
      
      // Determine portal based on role
      const portalMap = {
        'hr': 'hr',
        'employee': 'employee',
        'candidate': 'candidate'
      }
      const portal = portalMap[role] || 'employee'
      
      const sessionData = {
        _id: user._id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        portal: portal,
        loginTime: new Date().toISOString()
      }
      
      login(sessionData)
      console.log('Login successful!')
      console.log('Portal:', portal)
      
      // Navigate to the portal (will redirect to appropriate default page)
      navigate(`/${portal}`)
    } catch (backendError) {
      console.log('Backend auth failed, trying mock auth:', backendError.message)
      
      // Fallback to mock authentication
      try {
        console.log('Attempting mock auth for email:', email)
        const mockValidation = validateCredentials(email, password)
        console.log('Mock validation result:', mockValidation)
        
        if (!mockValidation.isValid) {
          throw new Error(mockValidation.message)
        }
        
        // Create mock session data for candidate
        const sessionData = {
          _id: mockValidation._id || '507f1f77bcf86cd799439011', // Use the demo candidate ID
          email: email,
          full_name: mockValidation.role === 'Candidate' ? 'John Doe' : mockValidation.role,
          role: mockValidation.role.toLowerCase(),
          portal: mockValidation.portal,
          loginTime: new Date().toISOString()
        }
        
        // Store mock token
        localStorage.setItem('access_token', 'mock_token_' + Date.now())
        
        login(sessionData)
        console.log('Mock login successful!')
        console.log('Portal:', mockValidation.portal)
        console.log('Session data:', sessionData)
        
        // Navigate to the portal
        navigate(`/${mockValidation.portal}`)
      } catch (mockError) {
        console.error('Both backend and mock auth failed:', mockError)
        setError(mockError.message || 'Invalid email or password')
      }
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
            type="email"
            placeholder="enter your email..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-primary focus:ring-1 focus:ring-primary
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
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 border border-neutral-200 rounded-md 
                       text-neutral-800 placeholder-neutral-400
                       focus:border-primary focus:ring-1 focus:ring-primary
                       transition-colors duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Sign In Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#000116] hover:bg-[#000116]/90 text-white font-medium 
                     py-3 px-4 rounded-md transition-colors duration-200
                     focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                     disabled:bg-neutral-400 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>

        {/* Demo Credentials Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-xs font-semibold text-blue-900 mb-2">📝 Demo Credentials:</p>
          <div className="text-xs text-blue-800 space-y-1">
            <p><strong>HR Portal:</strong> hr@bhoomishrms.com / HR@123456</p>
            <p><strong>Employee Portal:</strong> employee@bhoomishrms.com / Employee@123456</p>
            <p><strong>Candidate Portal:</strong> candidate@bhoomishrms.com / Candidate@123456</p>
          </div>
        </div>

        {/* Footer Links */}
        <div className="flex items-center justify-center gap-4 pt-4 mt-4 border-t border-neutral-100">
          <Link 
            to="/register" 
            className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Create Account
          </Link>
          <span className="text-neutral-300">|</span>
          <a 
            href="#" 
            className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Forgot password?
          </a>
          <span className="text-neutral-300">|</span>
          <a 
            href="#" 
            className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Help Center
          </a>
        </div>
      </form>
    </div>
  )
}

export default LoginForm
