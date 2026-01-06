import { useState, useEffect } from 'react'
import EmployeeSidebar from '../components/EmployeeSidebar'
import EmployeeHeader from '../components/EmployeeHeader'

function EmployeeAttendancePage({ onNavigate, onLogout }) {
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Format time as HH:MM:SS AM/PM
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: true 
    })
  }

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Stats data
  const stats = [
    {
      id: 1,
      label: 'Avg. Check-In',
      value: '09:05 AM'
    },
    {
      id: 2,
      label: 'Avg. Work Hours',
      value: '8h 45m'
    },
    {
      id: 3,
      label: 'On-Time Arrival',
      value: '92%'
    },
    {
      id: 4,
      label: 'Days Present',
      value: '22 Days'
    },
  ]

  // Attendance history data
  const attendanceHistory = [
    {
      id: 1,
      date: 'Dec 07, 2024',
      checkIn: '09:02 AM',
      checkOut: '06:05 PM',
      workHours: '9h 03m',
      status: 'Present'
    },
    {
      id: 2,
      date: 'Dec 06, 2024',
      checkIn: '08:55 AM',
      checkOut: '06:00 PM',
      workHours: '9h 05m',
      status: 'Present'
    },
    {
      id: 3,
      date: 'Dec 05, 2024',
      checkIn: '09:45 AM',
      checkOut: '06:15 PM',
      workHours: '8h 30m',
      status: 'Late'
    },
    {
      id: 4,
      date: 'Dec 04, 2024',
      checkIn: '09:00 AM',
      checkOut: '06:00 PM',
      workHours: '9h 00m',
      status: 'Present'
    },
    {
      id: 5,
      date: 'Dec 03, 2024',
      checkIn: '—',
      checkOut: '—',
      workHours: '—',
      status: 'Absent'
    },
    {
      id: 6,
      date: 'Dec 02, 2024',
      checkIn: '09:05 AM',
      checkOut: '01:05 PM',
      workHours: '4h 00m',
      status: 'Half Day'
    },
  ]

  const getStatusStyle = (status) => {
    switch(status) {
      case 'Present':
        return 'bg-green-50 text-green-700'
      case 'Late':
        return 'bg-amber-50 text-amber-700'
      case 'Absent':
        return 'bg-red-50 text-red-700'
      case 'Half Day':
        return 'bg-blue-50 text-blue-700'
      default:
        return 'bg-neutral-100 text-neutral-600'
    }
  }

  return (
    <div className="flex h-screen bg-neutral-50">
      <EmployeeSidebar currentPage="attendance" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <EmployeeHeader pageTitle="Attendance" />

        <main className="flex-1 overflow-y-auto p-8">
          
          {/* Check-in Card */}
          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8 mb-8">
            <div className="flex items-center justify-between">
              {/* Left: Time Display */}
              <div>
                <h2 className="text-2xl font-semibold text-neutral-800 mb-2">Good Morning, Sarah!</h2>
                <p className="text-sm text-neutral-400 mb-6">{formatDate(currentTime)}</p>
                <div className="text-5xl font-bold text-neutral-800 tracking-tight">
                  {formatTime(currentTime)}
                </div>
              </div>

              {/* Right: Check In Button */}
              <div className="text-center">
                <button className="w-32 h-32 rounded-full bg-blue-100 hover:bg-blue-200 flex items-center justify-center transition-colors mb-3">
                  <div className="text-center">
                    <svg className="w-12 h-12 text-blue-600 mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2a5 5 0 0 1 5 5v2a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z"/>
                      <path d="M12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"/>
                      <circle cx="12" cy="12" r="1" fill="currentColor"/>
                    </svg>
                    <span className="text-sm font-semibold text-blue-600">Check In</span>
                  </div>
                </button>
                <p className="text-xs text-neutral-400">You have not checked in yet</p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div key={stat.id} className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
                <p className="text-sm text-neutral-400 mb-2">{stat.label}</p>
                <p className="text-2xl font-semibold text-neutral-800">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Attendance History */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-neutral-800">Attendance History</h2>
              <button className="px-4 py-2 text-sm text-neutral-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                This Month
              </button>
            </div>

            <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-neutral-50 border-b border-neutral-100">
                    <tr>
                      <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase">Date</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase">Check In</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase">Check Out</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase">Work Hours</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceHistory.map((record) => (
                      <tr key={record.id} className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors">
                        <td className="py-4 px-6 text-sm text-neutral-800">{record.date}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{record.checkIn}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{record.checkOut}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{record.workHours}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default EmployeeAttendancePage