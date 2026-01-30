import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'

function EmployeeLeavesPage() {
  const { user } = useAuth()
  const [leaveType, setLeaveType] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [reason, setReason] = useState('')
  const [leaveHistory, setLeaveHistory] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      if (!user?._id) return
      
      try {
        setIsLoading(true)
        const response = await employeeService.getLeaveRequests(user._id)
        if (response.success) {
          setLeaveHistory(response.data.requests || [])
        }
      } catch (error) {
        console.error('Failed to fetch leave requests:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchLeaveRequests()
  }, [user])

  // Calculate leave balances from leave history
  const calculateLeaveBalances = () => {
    const leaveTypes = {
      'sick': { total: 10, used: 0, borderColor: 'border-l-green-500', displayName: 'Sick Leave' },
      'casual': { total: 8, used: 0, borderColor: 'border-l-amber-500', displayName: 'Casual Leave' },
      'earned': { total: 20, used: 0, borderColor: 'border-l-blue-500', displayName: 'Earned Leave' }
    }

    leaveHistory.forEach(request => {
      if (request.status === 'approved' && leaveTypes[request.leave_type]) {
        const startDate = new Date(request.start_date)
        const endDate = new Date(request.end_date)
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
        leaveTypes[request.leave_type].used += days
      }
    })

    return Object.entries(leaveTypes).map(([type, data], index) => ({
      id: index + 1,
      type: data.displayName,
      available: String(data.total - data.used),
      total: String(data.total),
      borderColor: data.borderColor
    }))
  }

  const leaveBalances = calculateLeaveBalances()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!leaveType || !fromDate || !toDate || !reason) {
      alert('Please fill in all fields')
      return
    }
    
    try {
      setIsSubmitting(true)
      const response = await employeeService.submitLeaveRequest({
        employee_id: user._id,
        leave_type: leaveType,
        start_date: fromDate,
        end_date: toDate,
        reason: reason
      })
      
      if (response.success) {
        alert('Leave request submitted successfully!')
        // Refresh leave history
        const updatedResponse = await employeeService.getLeaveRequests(user._id)
        if (updatedResponse.success) {
          setLeaveHistory(updatedResponse.data.requests || [])
        }
        // Reset form
        setLeaveType('')
        setFromDate('')
        setToDate('')
        setReason('')
      }
    } catch (error) {
      console.error('Failed to submit leave request:', error)
      alert('Failed to submit leave request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusStyle = (status) => {
    switch(status) {
      case 'Approved':
        return 'bg-green-50 text-green-700'
      case 'Rejected':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-neutral-100 text-neutral-600'
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-neutral-400">Loading...</div>
      </div>
    )
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const calculateDays = (startDate, endDate) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
  }

  const getLeaveTypeDisplayName = (type) => {
    const displayNames = {
      'sick': 'Sick Leave',
      'casual': 'Casual Leave',
      'earned': 'Earned Leave'
    }
    return displayNames[type] || type
  }

  return (
    <div className="p-8">
      {/* Leave Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {leaveBalances.map((leave) => (
          <div 
            key={leave.id}
            className={`bg-white rounded-xl border-l-4 ${leave.borderColor} shadow-sm p-6`}
          >
            <h3 className="text-sm font-medium text-neutral-500 mb-3">{leave.type}</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-semibold text-neutral-800">{leave.available}</span>
              {leave.total && (
                <span className="text-sm text-neutral-400 ml-1">
                  Available out of {leave.total}
                </span>
              )}
              {!leave.total && (
                <span className="text-sm text-neutral-400 ml-1">Available</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Apply for Leave Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-neutral-800 mb-6">Apply for Leave</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Leave Type */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Leave Type
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-600 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  <option value="">Select type...</option>
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="earned">Earned Leave</option>
                </select>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
              </div>

              {/* Duration Display */}
              {fromDate && toDate && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Duration
                  </label>
                  <div className="px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-600">
                    {calculateDays(fromDate, toDate)} Days
                  </div>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Reason
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe the reason for leave..."
                  rows="4"
                  className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder-neutral-400 focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#000116] hover:bg-[#000116]/90 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Leave History */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-neutral-800">Leave History</h2>
            <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="6" x2="20" y2="6"/>
                <line x1="4" y1="12" x2="20" y2="12"/>
                <line x1="4" y1="18" x2="14" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Leave Type</th>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">From</th>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">To</th>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Days</th>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Reason</th>
                    <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveHistory.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-neutral-500">
                        No leave requests found
                      </td>
                    </tr>
                  ) : (
                    leaveHistory.map((leave) => (
                      <tr key={leave._id} className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors">
                        <td className="py-4 px-6 text-sm text-neutral-800">{getLeaveTypeDisplayName(leave.leave_type)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{formatDate(leave.start_date)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{formatDate(leave.end_date)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{calculateDays(leave.start_date, leave.end_date)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{leave.reason}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(leave.status.charAt(0).toUpperCase() + leave.status.slice(1))}`}>
                            {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeLeavesPage
