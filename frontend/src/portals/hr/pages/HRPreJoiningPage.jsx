import { useState, useEffect } from 'react'
import { Eye } from 'lucide-react'
import { hrService } from '../../../services/hrService'

function HRPreJoiningPage() {
  const [preJoiningCandidates, setPreJoiningCandidates] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    employee_id: '',
    offer_accepted_date: '',
    joining_date: '',
    documents_pending: [],
    onboarding_tasks: []
  })

  useEffect(() => {
    fetchPreJoiningCandidates()
    fetchAllEmployees()
  }, [])

  const fetchPreJoiningCandidates = async () => {
    try {
      setLoading(true)
      const response = await hrService.getPreJoiningCandidates()
      setPreJoiningCandidates(response.data.candidates || [])
    } catch (error) {
      console.error('Error fetching pre-joining candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAllEmployees = async () => {
    try {
      const response = await hrService.getAllEmployees()
      setEmployees(response.data.employees || [])
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
  }

  const handleMoveToJoiningDay = async (employeeId, candidateName) => {
    if (!confirm(`Move ${candidateName} to Joining Day stage?`)) return
    
    try {
      await hrService.moveToJoiningDay(employeeId, {})
      alert('Employee moved to Joining Day stage successfully!')
      fetchPreJoiningCandidates()
    } catch (error) {
      console.error('Error moving to joining day:', error)
      alert('Failed to move employee: ' + error.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await hrService.addPreJoiningCandidate(formData)
      alert('Pre-joining candidate added successfully!')
      setShowAddModal(false)
      setFormData({
        employee_id: '',
        offer_accepted_date: '',
        joining_date: '',
        documents_pending: [],
        onboarding_tasks: []
      })
      fetchPreJoiningCandidates()
    } catch (error) {
      console.error('Error adding candidate:', error)
      alert('Failed to add candidate: ' + error.message)
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'documents_pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'documents_complete':
        return 'bg-green-100 text-green-700'
      case 'ready_to_join':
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

  const getDaysUntilJoining = (joiningDate) => {
    const days = Math.ceil((new Date(joiningDate) - new Date()) / (1000 * 60 * 60 * 24))
    return days
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => window.history.back()}
              className="text-neutral-600 hover:text-neutral-900"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-neutral-800">Pre-Joining Management</h1>
          </div>
          <p className="text-neutral-600">Manage candidates who have accepted offers and are preparing to join</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          + Add Candidate
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Total Pre-Joining</p>
              <p className="text-3xl font-bold text-neutral-800 mt-1">{preJoiningCandidates.length}</p>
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
              <p className="text-sm text-neutral-600">Documents Pending</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">
                {preJoiningCandidates.filter(c => c.status === 'documents_pending').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-600">Ready to Join</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {preJoiningCandidates.filter(c => c.status === 'ready_to_join').length}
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
              <p className="text-sm text-neutral-600">Joining This Week</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {preJoiningCandidates.filter(c => {
                  const days = getDaysUntilJoining(c.joining_date)
                  return days >= 0 && days <= 7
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
      </div>

      {/* Candidates Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-neutral-500">Loading candidates...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Candidate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Position</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Joining Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Days Until</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Documents</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {preJoiningCandidates.map((candidate) => {
                  const daysUntil = getDaysUntilJoining(candidate.joining_date)
                  return (
                    <tr key={candidate._id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {candidate.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'C'}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-neutral-800">{candidate.full_name || 'N/A'}</div>
                            <div className="text-xs text-neutral-500">{candidate.email || ''}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{candidate.position || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{formatDate(candidate.joining_date)}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-medium ${daysUntil < 0 ? 'text-red-600' : daysUntil <= 7 ? 'text-orange-600' : 'text-neutral-600'}`}>
                          {daysUntil < 0 ? 'Overdue' : `${daysUntil} days`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(candidate.status)}`}>
                          {candidate.status?.replace(/_/g, ' ') || 'pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">
                        {candidate.documents_completed || 0}/{candidate.documents_total || 0}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleMoveToJoiningDay(candidate.employee_id, candidate.full_name)}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg"
                          >
                            Move to Joining Day
                          </button>
                          <button 
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center justify-center"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {preJoiningCandidates.length === 0 && (
            <div className="px-6 py-12 text-center">
              <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
              </svg>
              <p className="text-neutral-500">No pre-joining candidates found</p>
              <p className="text-sm text-neutral-400 mt-2">Add candidates who have accepted offers</p>
            </div>
          )}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-neutral-100">
              <h2 className="text-xl font-bold text-neutral-800">Add Pre-Joining Candidate</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Select Employee *
                  </label>
                  <select
                    required
                    value={formData.employee_id}
                    onChange={(e) => setFormData({...formData, employee_id: e.target.value})}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select an employee...</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>
                        {emp.full_name} - {emp.position} ({emp.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Offer Accepted Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.offer_accepted_date}
                      onChange={(e) => setFormData({...formData, offer_accepted_date: e.target.value})}
                      className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Joining Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.joining_date}
                      onChange={(e) => setFormData({...formData, joining_date: e.target.value})}
                      className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-6 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Add Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default HRPreJoiningPage
