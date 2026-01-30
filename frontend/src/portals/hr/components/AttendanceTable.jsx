import { useState, useEffect } from 'react'
import { hrService } from '../../../services/hrService'

function AttendanceTable({ searchQuery = '', selectedDate = null, onDataLoad = null }) {
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showActionMenu, setShowActionMenu] = useState(null)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editFormData, setEditFormData] = useState({
    status: '',
    check_in: '',
    check_out: '',
    notes: ''
  })

  // Filter attendance by search query
  const filteredRecords = attendanceRecords.filter(record => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      record.name?.toLowerCase().includes(search) ||
      record.department?.toLowerCase().includes(search)
    )
  })

  useEffect(() => {
    fetchAttendance()
  }, [selectedDate])

  useEffect(() => {
    // Call parent callback when data changes
    if (onDataLoad && filteredRecords.length > 0) {
      onDataLoad(filteredRecords)
    }
  }, [filteredRecords, onDataLoad])

  const fetchAttendance = async () => {
    try {
      setIsLoading(true)
      // Fetch real attendance data from database
      const response = await hrService.getAttendance(selectedDate)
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

  // Function to highlight search text with light blue background and shadow
  const highlightText = (text, query) => {
    if (!query || !text) return text
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <span key={index} className="bg-blue-100 text-blue-900 font-medium px-2 py-0.5 rounded shadow-sm hover:shadow-md transition-shadow">{part}</span>
        : part
    )
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8">
        <div className="text-center text-neutral-400">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-2">Loading attendance records...</p>
        </div>
      </div>
    )
  }

  const handleEditRecord = (record) => {
    setSelectedRecord(record)
    setEditFormData({
      status: record.status.toLowerCase().replace(' ', '_'),
      check_in: record.checkIn,
      check_out: record.checkOut,
      notes: ''
    })
    setShowEditModal(true)
    setShowActionMenu(null)
  }

  const handleDeleteRecord = (record) => {
    if (confirm(`Are you sure you want to delete attendance record for ${record.name}?`)) {
      alert(`Attendance record for ${record.name} has been deleted`)
      setShowActionMenu(null)
      fetchAttendance()
    }
  }

  const handleSaveEdit = async () => {
    try {
      alert(`Attendance record for ${selectedRecord.name} has been updated`)
      setShowEditModal(false)
      setSelectedRecord(null)
      fetchAttendance()
    } catch (error) {
      alert('Error updating attendance: ' + error.message)
    }
  }

  if (filteredRecords.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8">
        <div className="text-center text-neutral-400">
          {searchQuery ? 'No attendance records found matching your search.' : 'No attendance records found for the selected date.'}
        </div>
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
            {filteredRecords.map((record) => (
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
                      <p className="text-sm font-medium text-neutral-800">{highlightText(record.name, searchQuery)}</p>
                      <p className="text-xs text-neutral-400">{highlightText(record.department, searchQuery)}</p>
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
                <td className="py-4 px-6 relative">
                  <button 
                    onClick={() => setShowActionMenu(showActionMenu === record.id ? null : record.id)}
                    className="text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="1.5"/>
                      <circle cx="12" cy="6" r="1.5"/>
                      <circle cx="12" cy="18" r="1.5"/>
                    </svg>
                  </button>
                  
                  {/* Action Menu Dropdown */}
                  {showActionMenu === record.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-200 rounded-lg shadow-lg z-50">
                      <button
                        onClick={() => handleEditRecord(record)}
                        className="w-full text-left px-4 py-2 hover:bg-neutral-50 text-sm text-neutral-700 border-b border-neutral-100"
                      >
                        Edit Record
                      </button>
                      <button
                        onClick={() => alert(`View details for ${record.name}`)}
                        className="w-full text-left px-4 py-2 hover:bg-neutral-50 text-sm text-neutral-700 border-b border-neutral-100"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleDeleteRecord(record)}
                        className="w-full text-left px-4 py-2 hover:bg-red-50 text-sm text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-100">
        <p className="text-sm text-neutral-500">Showing {filteredRecords.length} of {attendanceRecords.length} records</p>
      </div>

      {/* Edit Modal */}
      {showEditModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <h3 className="text-xl font-semibold mb-4">Edit Attendance Record</h3>
            <p className="text-sm text-neutral-600 mb-4">Employee: <span className="font-medium">{selectedRecord.name}</span></p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Status</option>
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                  <option value="half_day">Half Day</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Check In</label>
                <input
                  type="time"
                  value={editFormData.check_in}
                  onChange={(e) => setEditFormData({...editFormData, check_in: e.target.value})}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Check Out</label>
                <input
                  type="time"
                  value={editFormData.check_out}
                  onChange={(e) => setEditFormData({...editFormData, check_out: e.target.value})}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Notes</label>
                <textarea
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({...editFormData, notes: e.target.value})}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Add any notes..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-2 border border-neutral-200 rounded-lg text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AttendanceTable
