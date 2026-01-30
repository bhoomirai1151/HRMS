import { useState, useEffect, useRef } from 'react'
import AttendanceTable from '../components/AttendanceTable'
import { hrService } from '../../../services/hrService'

function HRAttendancePage() {
  // State for date picker and search
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [searchQuery, setSearchQuery] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [attendanceData, setAttendanceData] = useState([])

  const formatDateDisplay = (dateString) => {
    if (!dateString) return 'Select Date'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const handleDateChange = (e) => {
    const newDate = e.target.value
    setSelectedDate(newDate)
    setShowDatePicker(false)
  }

  const handleExport = () => {
    if (attendanceData.length === 0) {
      alert('No data to export')
      return
    }

    // Create CSV content
    const headers = ['Employee Name', 'Department', 'Date', 'Check In', 'Check Out', 'Status']
    const rows = attendanceData.map(record => [
      record.name,
      record.department,
      record.date,
      record.checkIn,
      record.checkOut,
      record.status
    ])

    let csvContent = headers.join(',')
    csvContent += '\n'
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n'
    })

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `attendance-${selectedDate}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="p-8">
      {/* Controls Bar */}
          <div className="flex items-center justify-between mb-6">
            {/* Left: Date Picker and Search */}
            <div className="flex items-center gap-4">
              {/* Date Picker */}
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-700 hover:bg-neutral-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Search Input */}
              <div className="relative w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg 
                    className="w-4 h-4 text-neutral-400" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder-neutral-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors duration-200"
                />
              </div>
            </div>
            
            {/* Right: Export Button */}
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
              title="Export attendance data to CSV"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export
            </button>
          </div>

      {/* Attendance Table */}
      <AttendanceTable 
        searchQuery={searchQuery} 
        selectedDate={selectedDate}
        onDataLoad={setAttendanceData}
      />
    </div>
  )
}

export default HRAttendancePage
