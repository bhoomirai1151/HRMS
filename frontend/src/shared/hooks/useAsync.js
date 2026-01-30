/**
 * useAsync.js - Custom hook for handling async operations
 * Handles loading, error, and success states automatically
 */

import { useState, useCallback } from 'react'
import { notification } from '../utils/notifications'

export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState('idle')
  const [value, setValue] = useState(null)
  const [error, setError] = useState(null)

  // The execute function wraps asyncFunction and handles setting state
  const execute = useCallback(
    async (...args) => {
      setStatus('pending')
      setValue(null)
      setError(null)

      try {
        const response = await asyncFunction(...args)
        setValue(response)
        setStatus('success')
        return response
      } catch (err) {
        setError(err)
        setStatus('error')
        // Auto-show error notification
        notification.error(err.message || 'An error occurred')
        throw err
      }
    },
    [asyncFunction]
  )

  // Call execute once if immediate is true
  // useEffect(() => {
  //   if (immediate) {
  //     execute()
  //   }
  // }, [execute, immediate])

  return { execute, status, value, error }
}

/**
 * useForm - Custom hook for form state management
 */
export const useForm = (initialValues = {}, onSubmit) => {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }))
    }
  }, [errors])

  const handleBlur = useCallback((e) => {
    const { name } = e.target
    setTouched(prev => ({
      ...prev,
      [name]: true
    }))
  }, [])

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      await onSubmit(values)
      notification.success('Form submitted successfully')
    } catch (err) {
      // Error already shown by onSubmit or notification
    } finally {
      setIsSubmitting(false)
    }
  }, [values, onSubmit])

  const setFieldError = useCallback((fieldName, error) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: error
    }))
  }, [])

  const setFieldValue = useCallback((fieldName, value) => {
    setValues(prev => ({
      ...prev,
      [fieldName]: value
    }))
  }, [])

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }, [initialValues])

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldError,
    setFieldValue,
    reset
  }
}

export default { useAsync, useForm }
