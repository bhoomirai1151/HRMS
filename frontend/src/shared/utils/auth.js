// Session management and authentication utilities

const SESSION_KEY = 'hrms_session'

// Portal credentials database
const portalCredentials = {
  hr: {
    email: 'hr@bhoomishrms.com',
    password: 'HR@123456',
    role: 'HR',
    portal: 'hr'
  },
  employee: {
    email: 'employee@bhoomishrms.com',
    password: 'Employee@123456',
    role: 'Employee',
    portal: 'employee'
  },
  candidate: {
    email: 'candidate@bhoomishrms.com',
    password: 'Candidate@123456',
    role: 'Candidate',
    portal: 'candidate',
    _id: '507f1f77bcf86cd799439011' // Mock candidate ID for demo
  },
  user: {
    email: 'bhoomirai1511@gmail.com',
    password: 'password123',
    role: 'Candidate',
    portal: 'candidate',
    _id: '507f1f77bcf86cd799439012' // User's candidate ID
  }
}

// Function to identify which portal to use based on email
export const identifyPortal = (email) => {
  console.log('Identifying portal for email:', email)
  console.log('Available credentials:', portalCredentials)
  
  for (const [key, credentials] of Object.entries(portalCredentials)) {
    console.log(`Checking ${key}: ${credentials.email.toLowerCase()} vs ${email.toLowerCase()}`)
    if (credentials.email.toLowerCase() === email.toLowerCase()) {
      console.log(`Found portal: ${key}`)
      return key
    }
  }
  console.log('No portal found for email:', email)
  return null
}

// Function to validate login credentials
export const validateCredentials = (email, password) => {
  const portal = identifyPortal(email)
  
  if (!portal) {
    return {
      isValid: false,
      message: 'Email not found. Please check your credentials.',
      portal: null
    }
  }

  const credentials = portalCredentials[portal]
  
  // For demo purposes, allow either the correct password or 'demo123' as universal password
  if (credentials.password !== password && password !== 'demo123') {
    return {
      isValid: false,
      message: 'Incorrect password. Try "demo123" or your assigned password.',
      portal: null
    }
  }

  return {
    isValid: true,
    message: 'Login successful!',
    portal: portal,
    role: credentials.role,
    _id: credentials._id,  // Include candidate ID if available
    email: credentials.email
  }
}

export function setSession(data) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(data))
}

export function getSession() {
  const session = localStorage.getItem(SESSION_KEY)
  return session ? JSON.parse(session) : null
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export function isAuthenticated() {
  return getSession() !== null
}
