import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function HRProbationTrackingPage() {
  const [probationEmployees, setProbationEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    fetchProbationEmployees()
  }, [])

  const fetchProbationEmployees = async () => {
    try {
      setLoading(true)
      const response = await hrService.getProbationEmployees()
      setProbationEmployees(response.data.employees || [])
    } catch (error) {
      console.error('Error fetching probation employees:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEmployees = probationEmployees.filter(emp => {
    if (filterStatus === 'all') return true
    return emp.probation_status === filterStatus
  })

  const getStatusColor = (status) => {
    switch(status) {
      case 'on_track':
        return 'bg-green-100 text-green-700'
      case 'needs_attention':
        return 'bg-yellow-100 text-yellow-700'
      case 'at_risk':
        return 'bg-red-100 text-red-700'
      case 'extended':
        return 'bg-orange-100 text-orange-700'
      case 'confirmed':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysRemaining = (endDate) => {
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24))
    return days
  }

  const getPerformanceColor = (rating) => {
    if (rating >= 4) return 'text-green-600'
    if (rating >= 3) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => window.history.back()}
            className="text-neutral-600 hover:text-neutral-900"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-neutral-800">Probation Tracking</h1>
        </div>
        <p className="text-neutral-600">Monitor employees on probation and track their performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">On Probation</p>
              <p className="text-3xl font-bold text-neutral-800 mt-1">{probationEmployees.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">On Track</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {probationEmployees.filter(e => e.probation_status === 'on_track').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Needs Attention</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">
                {probationEmployees.filter(e => e.probation_status === 'needs_attention').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Ending This Month</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {probationEmployees.filter(e => {
                  const days = getDaysRemaining(e.probation_end_date)
                  return days >= 0 && days <= 30
                }).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">At Risk</p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {probationEmployees.filter(e => e.probation_status === 'at_risk').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-neutral-700">Filter by Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="all">All Employees</option>
            <option value="on_track">On Track</option>
            <option value="needs_attention">Needs Attention</option>
            <option value="at_risk">At Risk</option>
            <option value="extended">Extended</option>
            <option value="confirmed">Confirmed</option>
          </select>
          <span className="text-sm text-neutral-500">
            Showing {filteredEmployees.length} of {probationEmployees.length} employees
          </span>
        </div>
      </div>

      {/* Employees Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-neutral-500">Loading probation employees...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Position</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Start Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">End Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Days Remaining</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Performance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredEmployees.map((employee) => {
                  const daysRemaining = getDaysRemaining(employee.probation_end_date)
                  return (
                    <tr key={employee._id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {employee.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'E'}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-neutral-800">{employee.full_name || 'N/A'}</div>
                            <div className="text-xs text-neutral-500">{employee.employee_id || ''}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{employee.position || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{formatDate(employee.probation_start_date)}</td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{formatDate(employee.probation_end_date)}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-medium ${daysRemaining < 0 ? 'text-red-600' : daysRemaining <= 30 ? 'text-orange-600' : 'text-neutral-600'}`}>
                          {daysRemaining < 0 ? 'Overdue' : `${daysRemaining} days`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${getPerformanceColor(employee.performance_rating || 0)}`}>
                            {employee.performance_rating?.toFixed(1) || '0.0'}
                          </span>
                          <span className="text-xs text-neutral-500">/5.0</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.probation_status)}`}>
                          {employee.probation_status?.replace(/_/g, ' ') || 'pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                            View Details
                          </button>
                          <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                            Update Status
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredEmployees.length === 0 && (
            <div className="px-6 py-12 text-center">
              <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <p className="text-neutral-500">No probation employees found</p>
              {filterStatus !== 'all' && (
                <p className="text-sm text-neutral-400 mt-2">
                  Try adjusting your filter criteria
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HRProbationTrackingPage
