/**
 * api.js - Centralized API Configuration
 * Single source of truth for all API endpoints and base URLs
 */

// Get API base URL from environment or use default
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// API endpoint paths
export const API_ENDPOINTS = {
  // Auth
  AUTH_LOGIN: '/api/auth/login',
  AUTH_REGISTER: '/api/auth/register',
  AUTH_REFRESH: '/api/auth/refresh',

  // HR Routes
  HR_EMPLOYEES: '/api/hr/employees',
  HR_CANDIDATES: '/api/candidates',
  HR_CANDIDATES_ONBOARDING: '/api/candidates/onboarding',
  HR_ONBOARDING: '/api/hr/onboarding',
  HR_ATTENDANCE: '/api/hr/attendance',
  HR_LEAVE: '/api/hr/leave',
  HR_PAYROLL: '/api/payroll',
  HR_SALARY_STRUCTURE: '/api/payroll/salary-structures',
  HR_PAYSLIPS: '/api/payroll/payslips',
  HR_PERFORMANCE: '/api/performance',
  HR_JOBS: '/api/hr/jobs',
  HR_APPLICATIONS: '/api/hr/applications',
  HR_OFFBOARDING: '/api/offboarding',

  // Employee Routes
  EMPLOYEE_PROFILE: '/api/employee/profile',
  EMPLOYEE_ATTENDANCE: '/api/employee/attendance',
  EMPLOYEE_LEAVE: '/api/employee/leave',
  EMPLOYEE_PAYSLIPS: '/api/payroll/my-payslips',
  EMPLOYEE_PERFORMANCE: '/api/performance',

  // Candidate Routes
  CANDIDATE_PROFILE: '/api/candidate/profile',
  CANDIDATE_ONBOARDING: '/api/candidate/onboarding',
  CANDIDATE_JOBS: '/api/candidate/jobs',
  CANDIDATE_APPLICATIONS: '/api/candidate/applications',

  // Notifications
  NOTIFICATIONS: '/api/notifications',

  // Offboarding
  OFFBOARDING_RESIGNATIONS: '/api/offboarding/resignations',
  OFFBOARDING_SETTLEMENTS: '/api/offboarding/settlements',
}

/**
 * Build full API URL
 * @param {string} endpoint - API endpoint from API_ENDPOINTS
 * @returns {string} Full URL
 */
export const buildUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`
}

/**
 * Get authentication headers
 * @returns {Object} Headers object with authorization token
 */
export const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

/**
 * Make authenticated API call
 * @param {string} url - API URL or endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Response>}
 */
export const apiCall = async (url, options = {}) => {
  const finalUrl = url.startsWith('http') ? url : buildUrl(url)
  
  const response = await fetch(finalUrl, {
    headers: getAuthHeaders(),
    ...options
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || `API Error: ${response.status}`)
  }

  return response
}

/**
 * Make authenticated GET request
 * @param {string} endpoint - API endpoint
 * @returns {Promise<Object>}
 */
export const apiGet = async (endpoint) => {
  const response = await apiCall(endpoint, { method: 'GET' })
  return response.json()
}

/**
 * Make authenticated POST request
 * @param {string} endpoint - API endpoint
 * @param {Object} data - Request body
 * @returns {Promise<Object>}
 */
export const apiPost = async (endpoint, data = {}) => {
  const response = await apiCall(endpoint, {
    method: 'POST',
    body: JSON.stringify(data)
  })
  return response.json()
}

/**
 * Make authenticated PUT request
 * @param {string} endpoint - API endpoint
 * @param {Object} data - Request body
 * @returns {Promise<Object>}
 */
export const apiPut = async (endpoint, data = {}) => {
  const response = await apiCall(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
  return response.json()
}

/**
 * Make authenticated DELETE request
 * @param {string} endpoint - API endpoint
 * @returns {Promise<Object>}
 */
export const apiDelete = async (endpoint) => {
  const response = await apiCall(endpoint, { method: 'DELETE' })
  return response.json()
}

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  buildUrl,
  getAuthHeaders,
  apiCall,
  apiGet,
  apiPost,
  apiPut,
  apiDelete
}
