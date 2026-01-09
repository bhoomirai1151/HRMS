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
    portal: 'candidate'
  }
}

// Function to identify which portal to use based on email
export const identifyPortal = (email) => {
  for (const [key, credentials] of Object.entries(portalCredentials)) {
    if (credentials.email.toLowerCase() === email.toLowerCase()) {
      return key
    }
  }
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
  
  if (credentials.password !== password) {
    return {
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
