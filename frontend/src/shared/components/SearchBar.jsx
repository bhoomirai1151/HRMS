/**
 * SearchBar.jsx - Reusable search and filter bar
 */

import React, { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'

const SearchBar = ({ 
  onSearch, 
  onFilterChange,
  placeholder = 'Search...',
  filters = [],
  showFilters = true,
  debounceMs = 300
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilters, setActiveFilters] = useState({})
  const [debounceTimer, setDebounceTimer] = useState(null)

  // Debounce search
  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
    
    const timer = setTimeout(() => {
      onSearch(searchTerm)
    }, debounceMs)
    
    setDebounceTimer(timer)
    
    return () => clearTimeout(timer)
  }, [searchTerm])

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    const newFilters = {
      ...activeFilters,
      [filterName]: value === '' ? null : value
    }
    setActiveFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    onSearch('')
  }

  const hasActiveFilters = Object.values(activeFilters).some(v => v !== null)

  return (
    <div className="space-y-3 p-4 bg-white border border-gray-200 rounded-lg">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchTerm && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      {showFilters && filters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filters.map(filter => (
            <div key={filter.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {filter.label}
              </label>
              {filter.type === 'select' ? (
                <select
                  value={activeFilters[filter.name] || ''}
                  onChange={(e) => handleFilterChange(filter.name, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="">All</option>
                  {filter.options.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : filter.type === 'date' ? (
                <input
                  type="date"
                  value={activeFilters[filter.name] || ''}
                  onChange={(e) => handleFilterChange(filter.name, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              ) : (
                <input
                  type="text"
                  value={activeFilters[filter.name] || ''}
                  onChange={(e) => handleFilterChange(filter.name, e.target.value)}
                  placeholder={filter.placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Active filters info */}
      {hasActiveFilters && (
        <div className="text-sm text-blue-600">
          {Object.entries(activeFilters).filter(([_, v]) => v !== null).length} filter(s) applied
        </div>
      )}
    </div>
  )
}

export default SearchBar
