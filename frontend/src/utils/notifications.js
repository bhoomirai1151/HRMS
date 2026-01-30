/**
 * notifications.js - Toast/Alert notification utility
 * Simple notification system without external dependencies
 */

let notificationId = 0
const activeNotifications = new Map()

/**
 * Show notification
 * @param {string} message - Message to display
 * @param {string} type - 'success', 'error', 'warning', 'info'
 * @param {number} duration - How long to show (ms), 0 = persistent
 */
export const showNotification = (message, type = 'info', duration = 4000) => {
  const id = notificationId++
  
  // Create notification element
  const notification = document.createElement('div')
  notification.className = `notification notification-${type}`
  notification.id = `notification-${id}`
  
  // Styling (can be overridden with CSS)
  Object.assign(notification.style, {
    position: 'fixed',
    bottom: `${20 + activeNotifications.size * 80}px`,
    right: '20px',
    padding: '16px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    maxWidth: '400px',
    zIndex: '9999',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    animation: 'slideIn 0.3s ease-out',
    transition: 'all 0.3s ease'
  })

  // Color based on type
  const colors = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6'
  }
  
  const bgColors = {
    success: '#f0fdf4',
    error: '#fef2f2',
    warning: '#fffbeb',
    info: '#eff6ff'
  }

  notification.style.backgroundColor = bgColors[type] || bgColors.info
  notification.style.color = colors[type] || colors.info
  notification.style.borderLeft = `4px solid ${colors[type] || colors.info}`

  // Add message
  notification.textContent = message

  // Add close button
  const closeBtn = document.createElement('button')
  closeBtn.innerHTML = '×'
  closeBtn.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: inherit;
    opacity: 0.6;
    padding: 0;
    width: 24px;
    height: 24px;
  `
  closeBtn.onclick = () => removeNotification(id)
  notification.appendChild(closeBtn)

  // Add to DOM
  document.body.appendChild(notification)
  activeNotifications.set(id, notification)

  // Auto remove after duration
  if (duration > 0) {
    setTimeout(() => removeNotification(id), duration)
  }

  return id
}

/**
 * Remove notification
 */
export const removeNotification = (id) => {
  const notification = activeNotifications.get(id)
  if (notification) {
    notification.style.animation = 'slideOut 0.3s ease-out'
    setTimeout(() => {
      notification.remove()
      activeNotifications.delete(id)
    }, 300)
  }
}

/**
 * Convenience methods
 */
export const notification = {
  success: (message, duration = 3000) => showNotification(message, 'success', duration),
  error: (message, duration = 5000) => showNotification(message, 'error', duration),
  warning: (message, duration = 4000) => showNotification(message, 'warning', duration),
  info: (message, duration = 4000) => showNotification(message, 'info', duration),
  loading: (message) => showNotification(message, 'info', 0), // Persistent
  remove: removeNotification,
  removeAll: () => {
    activeNotifications.forEach((_, id) => removeNotification(id))
  }
}

// Add CSS animations
const style = document.createElement('style')
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .notification {
    font-family: system-ui, -apple-system, sans-serif;
  }
`
document.head.appendChild(style)

export default notification
