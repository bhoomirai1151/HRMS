/**
 * notificationService.js - Notification API Service
 * 
 * Handles all notification-related API calls
 */

const API_BASE_URL = 'http://127.0.0.1:8000'

/**
 * Get authentication headers
 * @returns {Object} Headers with authorization token
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
}

export const notificationService = {
  /**
   * Get notifications for a user
   * @param {string} userId - User ID
   * @param {boolean} unreadOnly - Get only unread notifications
   * @returns {Promise<Object>} Notifications list
   */
  async getNotifications(userId, unreadOnly = false) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/?user_id=${userId}&unread_only=${unreadOnly}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch notifications')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Get unread notification count
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Unread count
   */
  async getUnreadCount(userId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/count?user_id=${userId}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch unread count')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} Success response
   */
  async markAsRead(notificationId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/notifications/mark-read/${notificationId}`,
        {
          method: 'POST',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to mark as read')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  },

  /**
   * Mark all notifications as read
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Success response
   */
  async markAllAsRead(userId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/notifications/mark-all-read?user_id=${userId}`,
        {
          method: 'POST',
          headers: getAuthHeaders()
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to mark all as read')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }
}
