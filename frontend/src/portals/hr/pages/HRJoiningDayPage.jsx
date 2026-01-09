import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function HRJoiningDayPage() {
  const [joiningToday, setJoiningToday] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchJoiningToday()
  }, [])

  const fetchJoiningToday = async () => {
    try {
      setLoading(true)
      const response = await hrService.getJoiningTodayCandidates()
      setJoiningToday(response.data.candidates || [])
    } catch (error) {
      console.error('Error fetching joining today:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMoveToProbation = async (employeeId, employeeName) => {
    if (!confirm(`Move ${employeeName} to Probation stage?`)) return
    
    try {
      await hrService.moveToProbation(employeeId, { probation_months: 3 })
      alert('Employee moved to Probation stage successfully!')
      fetchJoiningToday()
    } catch (error) {
      console.error('Error moving to probation:', error)
      alert('Failed to move employee: ' + error.message)
    }
  }

  const getTaskStatusColor = (completed, total) => {
    const percentage = (completed / total) * 100
    if (percentage === 100) return 'text-green-600'
    if (percentage >= 50) return 'text-orange-600'
    return 'text-red-600'
  }

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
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
          <h1 className="text-2xl font-bold text-neutral-800">Joining Day Management</h1>
        </div>
        <p className="text-neutral-600">Track employees joining today and manage their first-day experience</p>
      </div>

      {/* Today's Date Banner */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div>
              <p className="text-sm text-neutral-600">Today's Date</p>
              <p className="text-2xl font-bold text-neutral-800">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-neutral-600">Employees Joining</p>
            <p className="text-4xl font-bold text-green-600">{joiningToday.length}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Total Joining</p>
              <p className="text-3xl font-bold text-neutral-800 mt-1">{joiningToday.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Checked In</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {joiningToday.filter(e => e.checked_in).length}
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
              <p className="text-sm text-neutral-600">Orientation Completed</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {joiningToday.filter(e => e.orientation_completed).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Pending Setup</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">
                {joiningToday.filter(e => !e.setup_completed).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Employees List */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-neutral-500">Loading joining employees...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Position</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Check-In</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Tasks Progress</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {joiningToday.map((employee) => (
                  <tr key={employee._id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {employee.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'E'}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-neutral-800">{employee.full_name || 'N/A'}</div>
                          <div className="text-xs text-neutral-500">{employee.email || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{employee.position || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{employee.department || 'N/A'}</td>
                    <td className="px-6 py-4">
                      {employee.checked_in ? (
                        <div className="flex items-center gap-2 text-green-600">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                          <span className="text-sm font-medium">{formatTime(employee.check_in_time)}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-neutral-400">Not checked in</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-neutral-100 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all"
                            style={{ width: `${((employee.tasks_completed || 0) / (employee.tasks_total || 1)) * 100}%` }}
                          />
                        </div>
                        <span className={`text-sm font-medium ${getTaskStatusColor(employee.tasks_completed || 0, employee.tasks_total || 1)}`}>
                          {employee.tasks_completed || 0}/{employee.tasks_total || 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {employee.setup_completed ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          Complete
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                          In Progress
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleMoveToProbation(employee.employee_id, employee.full_name)}
                          className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          Move to Probation
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {joiningToday.length === 0 && (
            <div className="px-6 py-12 text-center">
              <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <p className="text-neutral-500">No employees joining today</p>
              <p className="text-sm text-neutral-400 mt-2">Check pre-joining for upcoming joiners</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HRJoiningDayPage
