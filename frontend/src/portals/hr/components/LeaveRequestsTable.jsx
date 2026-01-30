import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function LeaveRequestsTable() {
  const [leaveRequests, setLeaveRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchLeaveRequests()
  }, [])

  const fetchLeaveRequests = async () => {
    try {
      setIsLoading(true)
      const response = await hrService.getLeaveRequests()
      if (response.success) {
        // Transform backend data to match UI format
        const transformed = response.data.leave_requests.map(leave => ({
          id: leave._id,
          name: leave.employee?.full_name || 'Unknown',
          department: leave.employee?.department || 'N/A',
          leaveType: leave.leave_type || 'Leave',
          dates: `${new Date(leave.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(leave.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
          duration: `${leave.days || 1} Day${leave.days > 1 ? 's' : ''}`,
          status: leave.status.charAt(0).toUpperCase() + leave.status.slice(1),
          avatar: leave.employee?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U',
          avatarColor: getRandomColor()
        }))
        setLeaveRequests(transformed)
      }
    } catch (error) {
      console.error('Failed to fetch leave requests:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getRandomColor = () => {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500', 'bg-pink-500']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  const handleApprove = async (leaveId) => {
    try {
      const response = await hrService.updateLeaveRequest(leaveId, 'approved')
      if (response.success) {
        fetchLeaveRequests() // Refresh the list
      }
    } catch (error) {
      console.error('Failed to approve leave:', error)
    }
  }

  const handleReject = async (leaveId) => {
    try {
      const response = await hrService.updateLeaveRequest(leaveId, 'rejected')
      if (response.success) {
        fetchLeaveRequests() // Refresh the list
      }
    } catch (error) {
      console.error('Failed to reject leave:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 text-center text-neutral-400">
        Loading leave requests...
      </div>
    )
  }

  if (leaveRequests.length === 0) {
    return (
      <div className="p-6 text-center text-neutral-400">
        No leave requests found.
      </div>
    )
  }

  // Function to get status badge styling
  const getStatusStyle = (status) => {
    switch(status) {
      case 'Approved':
        return 'bg-green-50 text-green-700'
      case 'Pending':
        return 'bg-amber-50 text-amber-700'
      case 'Rejected':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-neutral-100 text-neutral-600'
    }
  }

  // Function to render action buttons based on status
  const renderActionButtons = (status, leaveId) => {
    if (status === 'Pending') {
      return (
        <div className="flex items-center gap-2">
          {/* Approve Button */}
          <button
            onClick={() => handleApprove(leaveId)}
            className="flex items-center justify-center w-8 h-8 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            title="Approve"
          >
            <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
          {/* Reject Button */}
          <button
            onClick={() => handleReject(leaveId)}
            className="flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            title="Reject"
          >
            <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <button className="w-8 h-8 flex items-center justify-center bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
            <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
          {/* Reject Button */}
          <button className="w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
            <svg className="w-4 h-4 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )
    } else {
      return (
        <button className="w-8 h-8 flex items-center justify-center bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors">
          <svg className="w-4 h-4 text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <circle cx="12" cy="8" r="0.5" fill="currentColor"/>
          </svg>
        </button>
      )
    }
  }

  return (
    <div>
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Employee
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Leave Type
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Dates
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Duration
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {leaveRequests.map((request) => (
              <tr 
                key={request.id} 
                className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors"
              >
                {/* Employee Column */}
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`w-10 h-10 ${request.avatarColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-sm font-medium">{request.avatar}</span>
                    </div>
                    {/* Name and Department */}
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{request.name}</p>
                      <p className="text-xs text-neutral-400">{request.department}</p>
                    </div>
                  </div>
                </td>

                {/* Leave Type Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{request.leaveType}</span>
                </td>

                {/* Dates Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{request.dates}</span>
                </td>

                {/* Duration Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{request.duration}</span>
                </td>

                {/* Status Column */}
                <td className="py-4 px-6">
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}>
                    {request.status}
                  </span>
                </td>

                {/* Actions Column */}
                <td className="py-4 px-6">
                  {renderActionButtons(request.status, request.id)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default LeaveRequestsTable
