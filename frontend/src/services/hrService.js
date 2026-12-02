// HR Portal API service

const API_BASE_URL = 'http://localhost:8000/api'

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
}

export const hrService = {
  /**
   * Get all employees
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Number of records to return
   * @returns {Promise<Object>} Employees list
   */
  async getEmployees(skip = 0, limit = 30) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employees?skip=${skip}&limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employees')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get employee by ID
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} Employee details
   */
  async getEmployeeById(employeeId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employees/${employeeId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Create new employee
   * @param {Object} employeeData - Employee data
   * @returns {Promise<Object>} Created employee
   */
  async createEmployee(employeeData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/employees`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(employeeData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to create employee')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Update employee
   * @param {string} employeeId - Employee ID
   * @param {Object} employeeData - Updated employee data
   * @returns {Promise<Object>} Updated employee
   */
  async updateEmployee(employeeId, employeeData) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employees/${employeeId}`,
        {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(employeeData)
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update employee')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Delete employee
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteEmployee(employeeId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employees/${employeeId}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to delete employee')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get leave requests
   * @param {string} status - Filter by status (pending, approved, rejected)
   * @returns {Promise<Object>} Leave requests
   */
  async getLeaveRequests(status = null) {
    try {
      const url = status 
        ? `${API_BASE_URL}/hr/leave-requests?status=${status}`
        : `${API_BASE_URL}/hr/leave-requests`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })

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
   * Update leave request status
   * @param {string} leaveRequestId - Leave request ID
   * @param {string} status - New status (approved, rejected)
   * @returns {Promise<Object>} Updated leave request
   */
  async updateLeaveRequest(leaveRequestId, newStatus) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/leave-requests/${leaveRequestId}/status?new_status=${newStatus}`,
        {
          method: 'PUT',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update leave status')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get attendance records
   * @param {string} date - Filter by date (YYYY-MM-DD)
   * @returns {Promise<Object>} Attendance records
   */
  async getAttendance(date = null) {
    try {
      const url = date 
        ? `${API_BASE_URL}/hr/attendance?date=${date}`
        : `${API_BASE_URL}/hr/attendance`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })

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
   * Get all job postings
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Number of records to return
   * @returns {Promise<Object>} Job postings list
   */
  async getJobPostings(skip = 0, limit = 50) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/jobs?skip=${skip}&limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch job postings')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Create job posting
   * @param {Object} jobData - Job posting data
   * @returns {Promise<Object>} Created job posting
   */
  async createJobPosting(jobData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/jobs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(jobData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to create job posting')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get applications (candidates)
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Number of records to return
   * @returns {Promise<Object>} Applications list
   */
  async getApplications(skip = 0, limit = 50) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/candidates?skip=${skip}&limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch applications')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get all candidate users
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Number of records to return
   * @returns {Promise<Object>} Candidates list
   */
  async getAllCandidateUsers(skip = 0, limit = 100) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/candidate-users?skip=${skip}&limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch candidates')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get candidate profile by ID
   * @param {string} candidateId - The candidate ID
   * @returns {Promise<Object>} Candidate details
   */
  async getCandidateProfile(candidateId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/candidate-users/${candidateId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch candidate profile')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  // Onboarding Module Services
  /**
   * Get onboarding stats
   * @returns {Promise<Object>} Onboarding statistics
   */
  async getOnboardingStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/stats`, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch onboarding stats')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get pre-joining candidates
   * @returns {Promise<Object>} Pre-joining candidates list
   */
  async getPreJoiningCandidates() {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/pre-joining`, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch pre-joining candidates')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Add pre-joining candidate
   * @param {Object} candidateData - Candidate data
   * @returns {Promise<Object>} Created candidate
   */
  async addPreJoiningCandidate(candidateData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/pre-joining`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(candidateData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to add candidate')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get employees joining today
   * @returns {Promise<Object>} Joining today employees list
   */
  async getJoiningTodayCandidates() {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/joining-today`, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch joining today')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get probation employees
   * @returns {Promise<Object>} Probation employees list
   */
  async getProbationEmployees() {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/probation`, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch probation employees')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Move employee to joining day stage
   * @param {string} employeeId - Employee ID
   * @param {Object} joiningData - Joining day data
   * @returns {Promise<Object>} Updated record
   */
  async moveToJoiningDay(employeeId, joiningData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/move-to-joining`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ employee_id: employeeId, ...joiningData })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to move to joining day')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Move employee to probation stage
   * @param {string} employeeId - Employee ID
   * @param {Object} probationData - Probation data
   * @returns {Promise<Object>} Updated record
   */
  async moveToProbation(employeeId, probationData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/move-to-probation`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ employee_id: employeeId, ...probationData })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to move to probation')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Update onboarding record
   * @param {string} recordId - Onboarding record ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated record
   */
  async updateOnboardingRecord(recordId, updateData) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/onboarding/update/${recordId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update record')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get all employees for onboarding selection
   * @returns {Promise<Object>} Employees list
   */
  async getAllEmployees() {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/employees`, {
        method: 'GET',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employees')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Update application status
   * @param {string} applicationId - Application ID
   * @param {string} newStatus - New status (pending, shortlisted, interview_scheduled, selected, rejected)
   * @returns {Promise<Object>} Updated application
   */
  async updateApplicationStatus(applicationId, newStatus) {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update application status')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  // ============= EMPLOYEE ACTIVITY INTEGRATION =============
  
  /**
   * Get all employee activities (leave requests, documents, onboarding updates, etc.)
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Number of records to return
   * @returns {Promise<Object>} Employee activities list
   */
  async getEmployeeActivities(skip = 0, limit = 50) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employee-activities?skip=${skip}&limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee activities')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get pending employee leave requests (not yet approved/rejected)
   * @returns {Promise<Object>} Pending leave requests
   */
  async getPendingEmployeeLeaveRequests() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employee-activities/leaves/pending`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch pending leave requests')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get recent employee document uploads
   * @param {number} limit - Number of recent records to return
   * @returns {Promise<Object>} Recent document uploads
   */
  async getRecentEmployeeDocuments(limit = 10) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employee-activities/documents?limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee documents')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get recent employee onboarding updates
   * @param {number} limit - Number of recent records to return
   * @returns {Promise<Object>} Recent onboarding updates
   */
  async getRecentOnboardingUpdates(limit = 10) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employee-activities/onboarding?limit=${limit}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch onboarding updates')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get employee resignation requests
   * @returns {Promise<Object>} Resignation requests
   */
  async getEmployeeResignations() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/hr/employee-activities/resignations`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch resignations')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }
}
