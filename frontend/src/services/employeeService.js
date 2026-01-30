// Employee Portal API service

const API_BASE_URL = 'http://127.0.0.1:8000/api'

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
}

export const employeeService = {
  /**
   * Get employee profile
   * @param {string} employeeId - Employee ID (optional)
   * @returns {Promise<Object>} Employee profile
   */
  async getProfile(employeeId = null) {
    try {
      const url = employeeId 
        ? `${API_BASE_URL}/employee/profile?employee_id=${employeeId}`
        : `${API_BASE_URL}/employee/profile`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch profile')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get attendance records
   * @param {string} employeeId - Employee ID
   * @param {string} startDate - Start date (not used by backend currently)
   * @param {string} endDate - End date (not used by backend currently)
   * @returns {Promise<Object>} Attendance records
   */
  async getAttendance(employeeId, startDate, endDate) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee/attendance?employee_id=${employeeId}&limit=100`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch attendance')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Record attendance (check-in/check-out)
   * @param {Object} attendanceData - Attendance data
   * @returns {Promise<Object>} Attendance record
   */
  async recordAttendance(attendanceData) {
    try {
      // Validate required fields
      if (!attendanceData.employee_id) {
        throw new Error('Employee ID is required')
      }
      if (!attendanceData.date) {
        throw new Error('Date is required')
      }
      if (!attendanceData.status) {
        throw new Error('Status is required')
      }
      
      const response = await fetch(`${API_BASE_URL}/employee/attendance`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(attendanceData)
      })

      if (!response.ok) {
        let errorMessage = 'Failed to record attendance'
        try {
          const error = await response.json()
          if (error.detail) {
            errorMessage = error.detail
          } else if (error.message) {
            errorMessage = error.message
          }
        } catch (e) {
          // Response was not JSON
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const result = await response.json()
      
      // If response doesn't have success flag, check if it has data
      if (!result.success && !result.data) {
        throw new Error(result.message || 'Failed to record attendance')
      }
      
      return result
    } catch (error) {
      console.error('Attendance recording error:', error)
      throw error
    }
  },

  /**
   * Get leave requests
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} Leave requests
   */
  async getLeaveRequests(employeeId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee/leave-requests?employee_id=${employeeId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch leave requests')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Submit leave request
   * @param {Object} leaveData - Leave request data
   * @returns {Promise<Object>} Created leave request
   */
  async submitLeaveRequest(leaveData) {
    try {
      const response = await fetch(`${API_BASE_URL}/employee/leave-request`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(leaveData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to submit leave request')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Update employee profile
   * @param {Object} profileData - Profile data to update
   * @returns {Promise<Object>} Updated profile
   */
  async updateProfile(profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/employee/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update profile')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Change password
   * @param {Object} passwordData - Password change data
   * @returns {Promise<Object>} Success response
   */
  async changePassword(passwordData) {
    try {
      const response = await fetch(`${API_BASE_URL}/employee/change-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(passwordData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to change password')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get documents
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} Documents list
   */
  async getDocuments(employeeId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee/documents?employee_id=${employeeId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch documents')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Upload document
   * @param {FormData} formData - Form data with file
   * @param {string} employeeId - Employee ID
   * @param {string} category - Document category
   * @returns {Promise<Object>} Upload response
   */
  async uploadDocument(formData, employeeId, category) {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(
        `${API_BASE_URL}/employee/upload-document?employee_id=${employeeId}&category=${category}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
            // Don't set Content-Type, browser will set it with boundary for multipart
          },
          body: formData
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to upload document')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Download document
   * @param {string} filename - Filename to download
   */
  downloadDocument(filename) {
    const token = localStorage.getItem('access_token')
    const url = `${API_BASE_URL}/employee/download-document/${filename}?token=${token}`
    window.open(url, '_blank')
  },

  /**
   * Get onboarding status
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} Onboarding status
   */
  async getOnboardingStatus(employeeId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee/onboarding/status?employee_id=${employeeId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch onboarding status')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Complete onboarding task
   * @param {string} employeeId - Employee ID
   * @param {string} taskId - Task ID
   * @returns {Promise<Object>} Update response
   */
  async completeOnboardingTask(employeeId, taskId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/employee/onboarding/task`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            employee_id: employeeId,
            task_id: taskId
          })
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to complete task')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }
}
