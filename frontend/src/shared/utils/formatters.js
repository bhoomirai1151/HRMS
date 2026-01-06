// Date formatting utilities
export function formatDate(date, format = 'MMM DD, YYYY') {
  if (!date) return '--'
  
  const d = new Date(date)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  
  const month = months[d.getMonth()]
  const day = d.getDate()
  const year = d.getFullYear()
  
  if (format === 'MMM DD, YYYY') {
    return `${month} ${day}, ${year}`
  }
  
  return d.toLocaleDateString()
}

export function formatTime(time) {
  if (!time) return '--'
  return time
}

export function formatDateTime(datetime) {
  if (!datetime) return '--'
  const d = new Date(datetime)
  return `${formatDate(d)} ${d.toLocaleTimeString()}`
}

// Currency formatting
export function formatCurrency(amount, currency = 'USD') {
  if (amount === null || amount === undefined) return '--'
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

// Number formatting
export function formatNumber(number) {
  if (number === null || number === undefined) return '--'
  return new Intl.NumberFormat('en-US').format(number)
}

// Name initials
export function getInitials(name) {
  if (!name) return '?'
  
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
