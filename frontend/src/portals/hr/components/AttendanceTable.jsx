import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function AttendanceTable() {
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAttendance()
  }, [])

  const fetchAttendance = async () => {
    try {
      setIsLoading(true)
      // Fetch real attendance data from database
      const response = await hrService.getAttendance()
      if (response.success) {
        // Transform backend data to UI format
        const transformed = response.data.attendance.map((att) => {
          const checkIn = att.check_in ? new Date(att.check_in).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--'
          const checkOut = att.check_out ? new Date(att.check_out).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--'
          const date = new Date(att.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          const empName = att.employee?.full_name || 'Unknown'
          
          return {
            id: att._id,
            name: empName,
            department: att.employee?.department || 'N/A',
            date: date,
            checkIn: checkIn,
            checkOut: checkOut,
            status: att.status === 'present' ? 'Present' : 
                   att.status === 'late' ? 'Late' : 
                   att.status === 'absent' ? 'Absent' : 
                   att.status === 'half_day' ? 'Half Day' : att.status,
            avatar: empName.split(' ').map(n => n[0]).join('').toUpperCase(),
            avatarColor: getRandomColor()
          }
        })
        setAttendanceRecords(transformed)
      }
    } catch (error) {
      console.error('Failed to fetch attendance:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getRandomColor = () => {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500', 'bg-pink-500']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8">
        <div className="text-center text-neutral-400">Loading attendance records...</div>
      </div>
    )
  }

  if (attendanceRecords.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8">
        <div className="text-center text-neutral-400">No attendance records found.</div>
      </div>
    )
  }

  // Function to get status badge styling
  const getStatusStyle = (status) => {
    switch(status) {
      case 'Present':
        return 'bg-green-50 text-green-700'
      case 'Late':
        return 'bg-amber-50 text-amber-700'
      case 'Absent':
        return 'bg-red-50 text-red-700'
      case 'Half Day':
        return 'bg-cyan-50 text-cyan-700'
      default:
        return 'bg-neutral-100 text-neutral-600'
    }
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-100 shadow-sm">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead className="bg-green-50">
            <tr>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Employee
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Date
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Check In
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Check Out
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {attendanceRecords.map((record) => (
              <tr 
                key={record.id} 
                className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors"
              >
                {/* Employee Column */}
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`w-10 h-10 ${record.avatarColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-sm font-medium">{record.avatar}</span>
                    </div>
                    {/* Name and Department */}
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{record.name}</p>
                      <p className="text-xs text-neutral-400">{record.department}</p>
                    </div>
                  </div>
                </td>

                {/* Date Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{record.date}</span>
                </td>

                {/* Check In Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{record.checkIn}</span>
                </td>

                {/* Check Out Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{record.checkOut}</span>
                </td>

                {/* Status Column */}
                <td className="py-4 px-6">
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(record.status)}`}>
                    {record.status}
                  </span>
                </td>

                {/* Action Column */}
                <td className="py-4 px-6">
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

      {/* Pagination Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-100">
        <p className="text-sm text-neutral-500">Showing 1-6 of 24 records</p>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors">
            Previous
          </button>
          <button className="px-4 py-2 text-sm text-white bg-[#031e3e] hover:bg-[#031e3e]/90 rounded-lg transition-colors">
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default AttendanceTable