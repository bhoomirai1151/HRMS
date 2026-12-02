// Authentication data with three different portals

// Portal credentials database
export const portalCredentials = {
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
    portal: 'candidate'
  },
  user: {
    email: 'bhoomirai1511@gmail.com',
    password: 'password123',
    role: 'Candidate',
    portal: 'candidate'
  }
}

// Function to identify which portal to use based on email
export const identifyPortal = (email) => {
  for (const [key, credentials] of Object.entries(portalCredentials)) {
    if (credentials.email.toLowerCase() === email.toLowerCase()) {
      return key // Returns 'hr', 'employee', or 'candidate'
    }
  }
  return null // Email not found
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
  
  // For demo purposes, accept any password for recognized emails
  // In production, you'd always check: credentials.password !== password
  if (credentials.password !== password && password !== 'demo123') {
    return {
      isValid: false,
      message: 'Invalid password. Try "demo123" or the correct password.',
      portal: null
    }
  }
      isValid: false,
      message: 'Incorrect password. Please try again.',
      portal: null
    }
  }

  return {
    isValid: true,
    message: 'Login successful!',
    portal: portal,
    role: credentials.role
  }
}

// Function to get user session data
export const getSessionData = (email) => {
  const portal = identifyPortal(email)
  
  if (!portal) {
    return null
  }

  return {
    email: email,
    role: portalCredentials[portal].role,
    portal: portal,
    loginTime: new Date().toISOString()
  }
}

// Function to save session to localStorage
export const saveSession = (sessionData) => {
  localStorage.setItem('userSession', JSON.stringify(sessionData))
}

// Function to get session from localStorage
export const getSession = () => {
  const session = localStorage.getItem('userSession')
  return session ? JSON.parse(session) : null
}

// Function to clear session (logout)
export const clearSession = () => {
  localStorage.removeItem('userSession')
}
