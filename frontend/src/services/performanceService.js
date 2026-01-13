const API_BASE_URL = 'http://127.0.0.1:8000/api/performance'

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
}

const performanceService = {
  // ============ Goals ============
  async createGoal(data) {
    try {
      const response = await fetch(`${API_BASE_URL}/goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to create goal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getAllGoals(filters = {}) {
    try {
      const params = new URLSearchParams(filters)
      const response = await fetch(`${API_BASE_URL}/goals?${params}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch goals')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getGoal(goalId) {
    try {
      const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch goal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getEmployeeGoals(employeeId, limit = 50) {
    try {
      const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/goals?limit=${limit}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee goals')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async updateGoal(goalId, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update goal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async deleteGoal(goalId) {
    try {
      const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to delete goal')
      }
      
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // ============ Appraisals ============
  async createAppraisal(data) {
    try {
      const response = await fetch(`${API_BASE_URL}/appraisals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to create appraisal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getAllAppraisals(filters = {}) {
    try {
      const params = new URLSearchParams(filters)
      const response = await fetch(`${API_BASE_URL}/appraisals?${params}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch appraisals')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getAppraisal(appraisalId) {
    try {
      const response = await fetch(`${API_BASE_URL}/appraisals/${appraisalId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch appraisal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getEmployeeAppraisals(employeeId, limit = 20) {
    try {
      const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/appraisals?limit=${limit}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee appraisals')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async updateAppraisal(appraisalId, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/appraisals/${appraisalId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update appraisal')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async deleteAppraisal(appraisalId) {
    try {
      const response = await fetch(`${API_BASE_URL}/appraisals/${appraisalId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to delete appraisal')
      }
      
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // ============ Manager Reviews ============
  async createManagerReview(data) {
    try {
      const response = await fetch(`${API_BASE_URL}/manager-reviews`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to create manager review')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getAllManagerReviews(filters = {}) {
    try {
      const params = new URLSearchParams(filters)
      const response = await fetch(`${API_BASE_URL}/manager-reviews?${params}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch manager reviews')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getManagerReview(reviewId) {
    try {
      const response = await fetch(`${API_BASE_URL}/manager-reviews/${reviewId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch manager review')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async getEmployeeManagerReviews(employeeId, limit = 20) {
    try {
      const response = await fetch(`${API_BASE_URL}/employees/${employeeId}/manager-reviews?limit=${limit}`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch employee manager reviews')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async updateManagerReview(reviewId, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/manager-reviews/${reviewId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to update manager review')
      }
      
      return { success: true, data: await response.json() }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async deleteManagerReview(reviewId) {
    try {
      const response = await fetch(`${API_BASE_URL}/manager-reviews/${reviewId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to delete manager review')
      }
      
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
}

export default performanceService
