import { useState, useEffect } from 'react'
import performanceService from '../../../services/performanceService'

function HRManagerReviewsTab({ onUpdate }) {
  const [reviews, setReviews] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const [formData, setFormData] = useState({
    employee_id: '',
    review_period: '',
    review_date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchReviews()
    fetchEmployees()
  }, [])

  const fetchReviews = async () => {
    setIsLoading(true)
    const response = await performanceService.getAllManagerReviews()
    if (response.success) {
      setReviews(response.data)
    }
    setIsLoading(false)
  }

  const fetchEmployees = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/hr/employees', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setEmployees(data)
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error)
    }
  }

  const handleCreate = async () => {
    const data = {
      ...formData,
      review_date: new Date(formData.review_date).toISOString()
    }

    const response = await performanceService.createManagerReview(data)
    if (response.success) {
      alert('Manager review created successfully!')
      setShowCreateModal(false)
      resetForm()
      fetchReviews()
      if (onUpdate) onUpdate()
    } else {
      alert('Error: ' + response.message)
    }
  }

  const handleDelete = async (reviewId) => {
    if (confirm('Are you sure you want to delete this review?')) {
      const response = await performanceService.deleteManagerReview(reviewId)
      if (response.success) {
        alert('Manager review deleted successfully!')
        fetchReviews()
        if (onUpdate) onUpdate()
      } else {
        alert('Error: ' + response.message)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      employee_id: '',
      review_period: '',
      review_date: new Date().toISOString().split('T')[0]
    })
  }

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'bg-gray-100 text-gray-700',
      submitted: 'bg-blue-100 text-blue-700',
      acknowledged: 'bg-green-100 text-green-700'
    }
    return badges[status] || 'bg-gray-100 text-gray-700'
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#031e3e]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Actions Bar */}
      <div className="flex items-center justify-end">
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
        >
          <span>+</span>
          Create Review
        </button>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Employee</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Period</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Review Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Performance</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Manager</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {reviews.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-neutral-500">
                  No reviews found. Create your first review!
                </td>
              </tr>
            ) : (
              reviews.map((review) => (
                <tr key={review._id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-neutral-800">{review.employee_name}</p>
                      <p className="text-xs text-neutral-500">{review.employee_email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">{review.review_period}</td>
                  <td className="px-4 py-3 text-neutral-700">{new Date(review.review_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {review.overall_performance ? (
                      <span className="font-medium text-green-600">{review.overall_performance.toFixed(1)}/5.0</span>
                    ) : (
                      <span className="text-neutral-400">Not rated</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-neutral-700">{review.manager_name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(review.status)}`}>
                      {review.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(review._id)}
                      className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-4">Create Manager Review</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Employee</label>
                <select
                  value={formData.employee_id}
                  onChange={(e) => setFormData({...formData, employee_id: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  required
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Review Period</label>
                <input
                  type="text"
                  value={formData.review_period}
                  onChange={(e) => setFormData({...formData, review_period: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  placeholder="e.g., January 2026, Q1 2026"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Review Date</label>
                <input
                  type="date"
                  value={formData.review_date}
                  onChange={(e) => setFormData({...formData, review_date: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  resetForm()
                }}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors"
              >
                Create Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HRManagerReviewsTab
