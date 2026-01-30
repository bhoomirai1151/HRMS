/**
 * search.js - Search and filter utilities
 * Reusable functions for searching and filtering lists
 */

/**
 * Search in array of objects
 * @param {Array} items - Array to search
 * @param {string} searchTerm - Search term
 * @param {Array} fields - Fields to search in (default: all)
 * @returns {Array} Filtered items
 */
export const searchItems = (items, searchTerm, fields = null) => {
  if (!searchTerm || searchTerm.trim() === '') {
    return items
  }

  const term = searchTerm.toLowerCase()
  
  return items.filter(item => {
    if (fields) {
      // Search only specified fields
      return fields.some(field => {
        const value = getNestedValue(item, field)
        return String(value).toLowerCase().includes(term)
      })
    } else {
      // Search all string fields
      return Object.values(item).some(value => {
        if (typeof value === 'string' || typeof value === 'number') {
          return String(value).toLowerCase().includes(term)
        }
        return false
      })
    }
  })
}

/**
 * Filter array by multiple criteria
 * @param {Array} items - Array to filter
 * @param {Object} filters - { fieldName: value, ... }
 * @returns {Array} Filtered items
 */
export const filterItems = (items, filters) => {
  if (!filters || Object.keys(filters).length === 0) {
    return items
  }

  return items.filter(item => {
    return Object.entries(filters).every(([field, value]) => {
      if (value === null || value === undefined || value === '') {
        return true // Skip empty filters
      }

      const itemValue = getNestedValue(item, field)
      
      // Handle different data types
      if (Array.isArray(value)) {
        return value.includes(itemValue)
      }
      
      if (typeof value === 'object' && value.min !== undefined) {
        // Range filter
        return itemValue >= value.min && itemValue <= value.max
      }

      return itemValue === value
    })
  })
}

/**
 * Sort array by field
 * @param {Array} items - Array to sort
 * @param {string} field - Field to sort by
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted items
 */
export const sortItems = (items, field, order = 'asc') => {
  const sorted = [...items].sort((a, b) => {
    const aVal = getNestedValue(a, field)
    const bVal = getNestedValue(b, field)

    // Handle null/undefined
    if (aVal == null && bVal == null) return 0
    if (aVal == null) return 1
    if (bVal == null) return -1

    // Handle different types
    if (typeof aVal === 'string') {
      return order === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal)
    }

    if (typeof aVal === 'number') {
      return order === 'asc' ? aVal - bVal : bVal - aVal
    }

    if (aVal instanceof Date) {
      return order === 'asc' ? aVal - bVal : bVal - aVal
    }

    return 0
  })

  return sorted
}

/**
 * Paginate array
 * @param {Array} items - Array to paginate
 * @param {number} page - Page number (1-based)
 * @param {number} pageSize - Items per page
 * @returns {Object} { items, totalPages, currentPage, total }
 */
export const paginateItems = (items, page = 1, pageSize = 10) => {
  const total = items.length
  const totalPages = Math.ceil(total / pageSize)
  const currentPage = Math.max(1, Math.min(page, totalPages))
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize

  return {
    items: items.slice(startIndex, endIndex),
    totalPages,
    currentPage,
    total,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1
  }
}

/**
 * Get nested object value by path
 * @param {Object} obj - Object to search
 * @param {string} path - Path (e.g., 'user.name', 'items.0.id')
 * @returns {*} Value at path
 */
export const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, prop) => {
    if (current == null) return null
    return current[prop]
  }, obj)
}

/**
 * Combine search, filter, sort, and pagination
 */
export const processItems = (items, options = {}) => {
  const {
    search = '',
    searchFields = null,
    filters = {},
    sortField = null,
    sortOrder = 'asc',
    page = 1,
    pageSize = 10
  } = options

  let processed = items

  // Search
  if (search) {
    processed = searchItems(processed, search, searchFields)
  }

  // Filter
  processed = filterItems(processed, filters)

  // Sort
  if (sortField) {
    processed = sortItems(processed, sortField, sortOrder)
  }

  // Paginate
  const paginated = paginateItems(processed, page, pageSize)

  return paginated
}

export default {
  searchItems,
  filterItems,
  sortItems,
  paginateItems,
  getNestedValue,
  processItems
}
