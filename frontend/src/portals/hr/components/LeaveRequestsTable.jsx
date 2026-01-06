function LeaveRequestsTable() {
  // Sample leave requests data
  const leaveRequests = [
    {
      id: 1,
      name: 'David Miller',
      department: 'Design Team',
      leaveType: 'Sick Leave',
      dates: 'Oct 25 - Oct 26',
      duration: '2 Days',
      status: 'Pending',
      avatar: 'DM',
      avatarColor: 'bg-orange-500'
    },
    {
      id: 2,
      name: 'Michael Chen',
      department: 'Engineering',
      leaveType: 'Casual Leave',
      dates: 'Nov 02',
      duration: '1 Day',
      status: 'Pending',
      avatar: 'MC',
      avatarColor: 'bg-blue-500'
    },
    {
      id: 3,
      name: 'Jessica Wright',
      department: 'Marketing',
      leaveType: 'Earned Leave',
      dates: 'Nov 10 - Nov 14',
      duration: '5 Days',
      status: 'Approved',
      avatar: 'JW',
      avatarColor: 'bg-pink-500'
    },
    {
      id: 4,
      name: 'Emily Davis',
      department: 'HR Dept',
      leaveType: 'Unpaid Leave',
      dates: 'Oct 12',
      duration: '1 Day',
      status: 'Rejected',
      avatar: 'ED',
      avatarColor: 'bg-purple-500'
    },
    {
      id: 5,
      name: 'Robert Fox',
      department: 'Sales',
      leaveType: 'Sick Leave',
      dates: 'Dec 01 - Dec 03',
      duration: '3 Days',
      status: 'Pending',
      avatar: 'RF',
      avatarColor: 'bg-red-500'
    },
  ]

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
  const renderActionButtons = (status) => {
    if (status === 'Pending') {
      return (
        <div className="flex items-center gap-2">
          {/* Approve Button */}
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
                  {renderActionButtons(request.status)}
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