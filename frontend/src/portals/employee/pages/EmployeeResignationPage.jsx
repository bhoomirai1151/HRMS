import React, { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle, Clock, Loader } from 'lucide-react'
import { useAuth } from '../../../shared/hooks/useAuth'

function EmployeeResignationPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('submit')
  const [resignations, setResignations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [formData, setFormData] = useState({
    resignation_date: '',
    notice_period_days: 30,
    reason: '',
    additional_notes: ''
  })

  useEffect(() => {
    if (activeTab === 'history') {
      fetchMyResignations()
    }
  }, [activeTab])

  const fetchMyResignations = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://127.0.0.1:8000/api/offboarding/resignation/my-resignations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      if (data.success || response.ok) {
        setResignations(Array.isArray(data.data) ? data.data : [])
      } else {
        const errorMsg = data.message || data.detail || 'Failed to fetch resignations'
        setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg))
      }
    } catch (err) {
      console.error('Error fetching resignations:', err)
      // Don't show error to user for read operations
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitResignation = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Calculate last working day
      const resignationDate = new Date(formData.resignation_date)
      const lastWorkingDay = new Date(resignationDate)
      lastWorkingDay.setDate(lastWorkingDay.getDate() + parseInt(formData.notice_period_days))

      const payload = {
        employee_id: user?.employee_id || user?.id || 'unknown',
        resignation_date: formData.resignation_date,
        last_working_day: lastWorkingDay.toISOString().split('T')[0],
        notice_period_days: parseInt(formData.notice_period_days),
        reason: formData.reason,
        comments: formData.additional_notes || ''
      }

      console.log('Sending resignation payload:', payload)
      console.log('User info:', user)

      const token = localStorage.getItem('access_token');
      const response = await fetch('http://127.0.0.1:8000/api/offboarding/resignation/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      console.log('Response status:', response.status)
      console.log('Response data:', data)

      if (data.success || response.ok) {
        setSuccess('Resignation submitted successfully!')
        setFormData({
          resignation_date: '',
          notice_period_days: 30,
          reason: '',
          additional_notes: ''
        })
        setTimeout(() => {
          setActiveTab('history')
          fetchMyResignations()
        }, 2000)
      } else {
        // Handle various error formats
        let errorMsg = 'Failed to submit resignation'
        if (data.message) {
          errorMsg = typeof data.message === 'string' ? data.message : JSON.stringify(data.message)
        } else if (data.detail) {
          errorMsg = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
        }
        setError(errorMsg)
      }
    } catch (err) {
      setError('Error submitting resignation: ' + (err.message || 'Unknown error'))
      console.error('Submission error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending Approval' },
      'approved': { bg: 'bg-green-100', text: 'text-green-800', label: 'Approved' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
      'completed': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Completed' }
    }
    return statusMap[status] || statusMap['pending']
  }

  return (
    <div className="flex-1 bg-neutral-50 overflow-auto">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Exit & Offboarding</h1>
          <p className="text-neutral-600 mt-2">Submit your resignation and manage your exit process</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-neutral-200">
          <button
            onClick={() => setActiveTab('submit')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'submit'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Submit Resignation
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'history'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            My Resignations
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'submit' ? (
          <div className="grid grid-cols-3 gap-6">
            {/* Form */}
            <div className="col-span-2">
              <div className="bg-white rounded-lg border border-neutral-200 p-6">
                <h2 className="text-xl font-semibold text-neutral-900 mb-6">Submit Your Resignation</h2>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-red-900 font-medium">Error</p>
                      <p className="text-red-700 text-sm mt-1">
                        {typeof error === 'string' ? error : JSON.stringify(error)}
                      </p>
                    </div>
                  </div>
                )}

                {success && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-green-900 font-medium">Success</p>
                      <p className="text-green-700 text-sm mt-1">{success}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmitResignation} className="space-y-6">
                  {/* Resignation Date */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Resignation Effective Date <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      name="resignation_date"
                      value={formData.resignation_date}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="text-xs text-neutral-500 mt-1">The date you plan to leave the organization</p>
                  </div>

                  {/* Notice Period */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Notice Period (Days) <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="notice_period_days"
                      value={formData.notice_period_days}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value={15}>15 Days</option>
                      <option value={30}>30 Days</option>
                      <option value={45}>45 Days</option>
                      <option value={60}>60 Days</option>
                      <option value={90}>90 Days</option>
                    </select>
                    <p className="text-xs text-neutral-500 mt-1">Notice period as per your contract</p>
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Reason for Resignation <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="reason"
                      value={formData.reason}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a reason</option>
                      <option value="Better Opportunity">Better Opportunity</option>
                      <option value="Higher Salary">Higher Salary</option>
                      <option value="Location">Location</option>
                      <option value="Career Change">Career Change</option>
                      <option value="Further Studies">Further Studies</option>
                      <option value="Personal Reasons">Personal Reasons</option>
                      <option value="Family Relocation">Family Relocation</option>
                      <option value="Health Reasons">Health Reasons</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Additional Notes */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      name="additional_notes"
                      value={formData.additional_notes}
                      onChange={handleInputChange}
                      placeholder="Add any additional information you'd like to share..."
                      rows="4"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Resignation'
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Info Panel */}
            <div className="col-span-1">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">Important Information</h3>
                <ul className="space-y-3 text-sm text-blue-800">
                  <li className="flex gap-3">
                    <span className="font-bold">•</span>
                    <span>Submit your resignation formally through this portal</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold">•</span>
                    <span>Your HR manager will review and approve your request</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold">•</span>
                    <span>Full and Final settlement will be processed upon approval</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold">•</span>
                    <span>You can track your exit process from "My Resignations"</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold">•</span>
                    <span>An experience letter will be generated after final settlement</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : resignations.length === 0 ? (
              <div className="bg-white rounded-lg border border-neutral-200 p-12 text-center">
                <Clock className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                <p className="text-neutral-600 text-lg font-medium">No resignations submitted yet</p>
                <p className="text-neutral-500 text-sm mt-2">Click on "Submit Resignation" tab to start the exit process</p>
              </div>
            ) : (
              <div className="space-y-4">
                {resignations.map((resignation) => {
                  const statusStyle = getStatusBadge(resignation.status)
                  return (
                    <div key={resignation._id} className="bg-white rounded-lg border border-neutral-200 p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-neutral-900">
                            Resignation Request #{resignation.request_id || resignation._id.slice(-8).toUpperCase()}
                          </h3>
                          <p className="text-sm text-neutral-600 mt-1">
                            Submitted on {new Date(resignation.submitted_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                          {statusStyle.label}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-neutral-600 uppercase font-medium">Resignation Date</p>
                          <p className="text-sm font-semibold text-neutral-900 mt-1">
                            {new Date(resignation.resignation_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-600 uppercase font-medium">Notice Period</p>
                          <p className="text-sm font-semibold text-neutral-900 mt-1">
                            {resignation.notice_period_days} days
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-600 uppercase font-medium">Reason</p>
                          <p className="text-sm font-semibold text-neutral-900 mt-1">
                            {resignation.reason}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-600 uppercase font-medium">Last Working Day</p>
                          <p className="text-sm font-semibold text-neutral-900 mt-1">
                            {resignation.last_working_day 
                              ? new Date(resignation.last_working_day).toLocaleDateString()
                              : 'TBD'
                            }
                          </p>
                        </div>
                      </div>

                      {resignation.additional_notes && (
                        <div className="mb-4 p-3 bg-neutral-50 rounded-lg">
                          <p className="text-xs text-neutral-600 uppercase font-medium mb-1">Notes</p>
                          <p className="text-sm text-neutral-700">{resignation.additional_notes}</p>
                        </div>
                      )}

                      {resignation.rejection_reason && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-xs text-red-600 uppercase font-medium mb-1">Rejection Reason</p>
                          <p className="text-sm text-red-700">{resignation.rejection_reason}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeResignationPage
