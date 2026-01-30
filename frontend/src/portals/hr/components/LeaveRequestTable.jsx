import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function LeaveRequestTable() {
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
        const transformed = response.data.leave_requests.slice(0, 4).map(leave => ({
          id: leave._id,
          name: leave.employee?.full_name || 'Unknown',
          leaveType: leave.leave_type || 'Leave',
          duration: `${leave.days || 1} Day${leave.days > 1 ? 's' : ''}`,
          dates: `${new Date(leave.start_date).toLocaleDateString()} - ${new Date(leave.end_date).toLocaleDateString()}`,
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
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
        <div className="text-center text-neutral-400">Loading leave requests...</div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-neutral-800">Recent Leave Requests</h2>
        <button className="text-sm text-blue-500 hover:text-blue-600 transition-colors">
          View All
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-neutral-100">
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Employee
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Leave Type
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Duration
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Dates
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {leaveRequests.map((request) => (
              <tr key={request.id} className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors">
                {/* Employee Column */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`w-9 h-9 ${request.avatarColor} rounded-full flex items-center justify-center`}>
                      <span className="text-white text-xs font-medium">{request.avatar}</span>
                    </div>
                    {/* Name */}
                    <span className="text-sm font-medium text-neutral-800">{request.name}</span>
                  </div>
                </td>

                {/* Leave Type Column */}
                <td className="py-4 px-4">
                  <span className="text-sm text-neutral-600">{request.leaveType}</span>
                </td>

                {/* Duration Column */}
                <td className="py-4 px-4">
                  <span className="text-sm text-neutral-600">{request.duration}</span>
                </td>

                {/* Dates Column */}
                <td className="py-4 px-4">
                  <span className="text-sm text-neutral-600">{request.dates}</span>
                </td>

                {/* Status Column */}
                <td className="py-4 px-4">
                  <span 
                    className={`
                      inline-flex px-3 py-1 rounded-full text-xs font-medium
                      ${request.status === 'Pending' 
                        ? 'bg-amber-50 text-amber-700' 
                        : 'bg-green-50 text-green-700'
                      }
                    `}
                  >
                    {request.status}
                  </span>
                </td>

                {/* Action Column */}
                <td className="py-4 px-4">
                  <button className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="1.5"/>
                      <circle cx="12" cy="6" r="1.5"/>
                      <circle cx="12" cy="18" r="1.5"/>
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default LeaveRequestTable
