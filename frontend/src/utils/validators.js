/**
 * validators.js - Form validation utility functions
 * Centralized validation logic for common fields
 */

export const validators = {
  /**
   * Validate email format
   */
  email: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email) ? null : 'Invalid email format'
  },

  /**
   * Validate required field
   */
  required: (value, fieldName = 'This field') => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return `${fieldName} is required`
    }
    return null
  },

  /**
   * Validate minimum length
   */
  minLength: (value, min, fieldName = 'Field') => {
    if (value && value.length < min) {
      return `${fieldName} must be at least ${min} characters`
    }
    return null
  },

  /**
   * Validate maximum length
   */
  maxLength: (value, max, fieldName = 'Field') => {
    if (value && value.length > max) {
      return `${fieldName} must not exceed ${max} characters`
    }
    return null
  },

  /**
   * Validate phone number (10-15 digits)
   */
  phone: (phone) => {
    const regex = /^\d{10,15}$/
    return regex.test(phone.replace(/\D/g, '')) ? null : 'Invalid phone number'
  },

  /**
   * Validate account number (numeric, 9-18 digits)
   */
  accountNumber: (account) => {
    const regex = /^\d{9,18}$/
    return regex.test(account) ? null : 'Invalid account number (9-18 digits)'
  },

  /**
   * Validate IFSC code (Indian bank code)
   */
  ifscCode: (ifsc) => {
    const regex = /^[A-Z]{4}0[A-Z0-9]{6}$/
    return regex.test(ifsc) ? null : 'Invalid IFSC code format'
  },

  /**
   * Validate amount (positive number)
   */
  amount: (amount, fieldName = 'Amount') => {
    const num = parseFloat(amount)
    if (isNaN(num) || num <= 0) {
      return `${fieldName} must be a positive number`
    }
    return null
  },

  /**
   * Validate date is not in past
   */
  futureDate: (date, fieldName = 'Date') => {
    const selectedDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      return `${fieldName} cannot be in the past`
    }
    return null
  },

  /**
   * Validate date is not in future
   */
  pastDate: (date, fieldName = 'Date') => {
    const selectedDate = new Date(date)
    const today = new Date()
    today.setHours(23, 59, 59, 999)
    
    if (selectedDate > today) {
      return `${fieldName} cannot be in the future`
    }
    return null
  },

  /**
   * Validate notice period (1-90 days)
   */
  noticePeriod: (days) => {
    const num = parseInt(days)
    if (isNaN(num) || num < 1 || num > 90) {
      return 'Notice period must be between 1 and 90 days'
    }
    return null
  },

  /**
   * Validate salary component name
   */
  salaryComponent: (name) => {
    if (!name || name.trim().length < 2) {
      return 'Component name must be at least 2 characters'
    }
    if (name.trim().length > 50) {
      return 'Component name cannot exceed 50 characters'
    }
    return null
  },

  /**
   * Validate job title
   */
  jobTitle: (title) => {
    if (!title || title.trim().length < 3) {
      return 'Job title must be at least 3 characters'
    }
    if (title.trim().length > 100) {
      return 'Job title cannot exceed 100 characters'
    }
    return null
  },

  /**
   * Validate password strength
   */
  password: (password) => {
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters'
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter'
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter'
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number'
    }
    if (!/[!@#$%^&*]/.test(password)) {
      return 'Password must contain at least one special character (!@#$%^&*)'
    }
    return null
  },

  /**
   * Validate all fields in an object
   */
  validateForm: (formData, rules) => {
    const errors = {}
    
    Object.keys(rules).forEach(field => {
      const fieldRules = rules[field]
      const value = formData[field]
      
      if (Array.isArray(fieldRules)) {
        for (let rule of fieldRules) {
          const error = rule(value)
          if (error) {
            errors[field] = error
            break
          }
        }
      } else {
        const error = fieldRules(value)
        if (error) {
          errors[field] = error
        }
      }
    })
    
    return errors
  }
}

export default validators
