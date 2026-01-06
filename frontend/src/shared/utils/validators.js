// Email validation
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Phone validation
export function isValidPhone(phone) {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
}

// Password validation
export function isValidPassword(password) {
  return password && password.length >= 8
}

// Required field validation
export function isRequired(value) {
  return value !== null && value !== undefined && value.toString().trim() !== ''
}

// Min length validation
export function minLength(value, min) {
  return value && value.length >= min
}

// Max length validation
export function maxLength(value, max) {
  return value && value.length <= max
}

// Form validation helper
export function validateForm(values, rules) {
  const errors = {}
  
  Object.keys(rules).forEach(field => {
    const fieldRules = rules[field]
    const value = values[field]
    
    if (fieldRules.required && !isRequired(value)) {
      errors[field] = `${fieldRules.label || field} is required`
      return
    }
    
    if (fieldRules.email && value && !isValidEmail(value)) {
      errors[field] = 'Invalid email address'
      return
    }
    
    if (fieldRules.phone && value && !isValidPhone(value)) {
      errors[field] = 'Invalid phone number'
      return
    }
    
    if (fieldRules.minLength && value && !minLength(value, fieldRules.minLength)) {
      errors[field] = `Must be at least ${fieldRules.minLength} characters`
      return
    }
    
    if (fieldRules.maxLength && value && !maxLength(value, fieldRules.maxLength)) {
      errors[field] = `Must be no more than ${fieldRules.maxLength} characters`
      return
    }
    
    if (fieldRules.custom && value) {
      const customError = fieldRules.custom(value, values)
      if (customError) {
        errors[field] = customError
      }
    }
  })
  
  return errors
}
