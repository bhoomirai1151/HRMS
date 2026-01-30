// Candidate Portal API service

const API_BASE_URL = '/api'

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

export const candidateService = {
  /**
   * Get all available jobs
   * @returns {Promise<Object>} Jobs list
   */
  async getJobs() {
    try {
      const response = await fetch(`${API_BASE_URL}/candidate/jobs`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch jobs')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get job by ID
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Job details
   */
  async getJobById(jobId) {
    try {
      const response = await fetch(`${API_BASE_URL}/candidate/jobs/${jobId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch job details')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Apply for a job
   * @param {Object} applicationData - Application data
   * @returns {Promise<Object>} Application confirmation
   */
  async applyForJob(applicationData) {
    try {
      const response = await fetch(`${API_BASE_URL}/candidate/apply`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(applicationData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to submit application')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get candidate's applications
   * @param {string} candidateId - Candidate ID
   * @returns {Promise<Object>} Applications list
   */
  async getApplications(candidateId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/candidate/applications?candidate_id=${candidateId}`,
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
   * Get application status
   * @param {string} applicationId - Application ID
   * @returns {Promise<Object>} Application status
   */
  async getApplicationStatus(applicationId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/candidate/applications/${applicationId}/status`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch application status')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get candidate profile
   * @param {string} candidateId - Candidate ID
   * @returns {Promise<Object>} Profile data
   */
  async getProfile(candidateId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/candidate/profile?candidate_id=${candidateId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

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
   * Update candidate profile
   * @param {string} candidateId - Candidate ID
   * @param {Object} profileData - Profile data to update
   * @returns {Promise<Object>} Updated profile
   */
  async updateProfile(candidateId, profileData) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/candidate/profile?candidate_id=${candidateId}`,
        {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(profileData)
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update profile')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }
}
