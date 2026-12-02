import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'

function EmployeeAttendancePage() {
  const { user } = useAuth()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [attendanceHistory, setAttendanceHistory] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCheckingIn, setIsCheckingIn] = useState(false)
  const [todayAttendance, setTodayAttendance] = useState(null)

  // Fetch attendance data
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!user?._id) return
      
      try {
        setIsLoading(true)
        // Fetch last 30 days of attendance
        const endDate = new Date().toISOString().split('T')[0]
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        
        const response = await employeeService.getAttendance(user._id, startDate, endDate)
        if (response.success) {
          const attendanceData = response.data.records || []
          setAttendanceHistory(attendanceData)
          
          // Check if there's attendance for today
          const today = new Date().toISOString().split('T')[0]
          const todayRecord = attendanceData.find(record => record.date.split('T')[0] === today)
          setTodayAttendance(todayRecord)
        }
      } catch (error) {
        console.error('Failed to fetch attendance:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchAttendance()
  }, [user])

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

  // Get time-based greeting
  const getTimeBasedGreeting = () => {
    const hour = currentTime.getHours()
    
    if (hour >= 5 && hour < 12) {
      return 'Good Morning'
    } else if (hour >= 12 && hour < 17) {
      return 'Good Afternoon'
    } else if (hour >= 17 && hour < 21) {
      return 'Good Evening'
    } else {
      return 'Good Night'
    }
  }

  const handleCheckIn = async () => {
    if (isCheckingIn) return
    
    // Validation checks
    if (!user) {
      alert('User not found. Please log in again.')
      return
    }
    
    if (!user._id) {
      alert('User ID not found. Please log out and log back in.')
      return
    }
    
    try {
      setIsCheckingIn(true)
      const today = new Date().toISOString().split('T')[0]
      
      if (todayAttendance && todayAttendance.check_in) {
        // Check out
        const checkOutTime = new Date().toISOString()
        console.log('Sending check-out:', { employee_id: user._id, date: today, status: 'present', check_out: checkOutTime })
        
        const response = await employeeService.recordAttendance({
          employee_id: user._id,
          date: today,
          status: 'present',
          check_out: checkOutTime
        })
        
        console.log('Check-out response:', response)
        
        if (response.success) {
          alert('Checked out successfully!')
          // Refresh attendance data
          const endDate = new Date().toISOString().split('T')[0]
          const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          const attendanceResponse = await employeeService.getAttendance(user._id, startDate, endDate)
          if (attendanceResponse.success) {
            const attendanceData = attendanceResponse.data.records || []
            setAttendanceHistory(attendanceData)
            const todayRecord = attendanceData.find(record => record.date.split('T')[0] === today)
            setTodayAttendance(todayRecord)
          }
        } else {
          const errorMsg = response.message || 'Please try again.'
          console.error('Check-out failed:', response)
          alert(`Failed to check out: ${errorMsg}`)
        }
      } else {
        // Check in
        const checkInTime = new Date().toISOString()
        console.log('Sending check-in:', { employee_id: user._id, date: today, status: 'present', check_in: checkInTime })
        
        const response = await employeeService.recordAttendance({
          employee_id: user._id,
          date: today,
          status: 'present',
          check_in: checkInTime
        })
        
        console.log('Check-in response:', response)
        
        if (response.success) {
          alert('Checked in successfully!')
          // Refresh attendance data
          const endDate = new Date().toISOString().split('T')[0]
          const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          const attendanceResponse = await employeeService.getAttendance(user._id, startDate, endDate)
          if (attendanceResponse.success) {
            const attendanceData = attendanceResponse.data.records || []
            setAttendanceHistory(attendanceData)
            const todayRecord = attendanceData.find(record => record.date.split('T')[0] === today)
            setTodayAttendance(todayRecord)
          }
        } else {
          const errorMsg = response.message || 'Please try again.'
          console.error('Check-in failed:', response)
          alert(`Failed to check in: ${errorMsg}`)
        }
      }
    } catch (error) {
      console.error('Failed to record attendance:', error)
      const errorMessage = error.message || error.toString()
      alert(`Failed to record attendance: ${errorMessage}`)
    } finally {
      setIsCheckingIn(false)
    }
  }

  const calculateStats = () => {
    const presentRecords = attendanceHistory.filter(r => r.status === 'present' && r.check_in)
    
    if (presentRecords.length === 0) {
      return {
        avgCheckIn: '—',
        avgWorkHours: '—',
        onTimePercentage: '—',
        daysPresent: '0 Days'
      }
    }

    // Calculate average check-in time
    const checkInTimes = presentRecords
      .filter(r => r.check_in)
      .map(r => {
        const date = new Date(r.check_in)
        return date.getHours() * 60 + date.getMinutes()
      })
    const avgCheckInMinutes = checkInTimes.reduce((a, b) => a + b, 0) / checkInTimes.length
    const avgCheckInHours = Math.floor(avgCheckInMinutes / 60)
    const avgCheckInMins = Math.round(avgCheckInMinutes % 60)
    const avgCheckIn = `${String(avgCheckInHours % 12 || 12).padStart(2, '0')}:${String(avgCheckInMins).padStart(2, '0')} ${avgCheckInHours >= 12 ? 'PM' : 'AM'}`

    // Calculate average work hours
    const workHours = presentRecords
      .filter(r => r.check_in && r.check_out)
      .map(r => {
        const checkIn = new Date(r.check_in)
        const checkOut = new Date(r.check_out)
        return (checkOut - checkIn) / (1000 * 60 * 60)
      })
    const avgWorkHrs = workHours.length > 0 ? workHours.reduce((a, b) => a + b, 0) / workHours.length : 0
    const avgWorkHours = `${Math.floor(avgWorkHrs)}h ${Math.round((avgWorkHrs % 1) * 60)}m`

    // Calculate on-time percentage (before 9:30 AM)
    const onTimeCount = presentRecords.filter(r => {
      const checkIn = new Date(r.check_in)
      const checkInMinutes = checkIn.getHours() * 60 + checkIn.getMinutes()
      return checkInMinutes < 9 * 60 + 30
    }).length
    const onTimePercentage = `${Math.round((onTimeCount / presentRecords.length) * 100)}%`

    return {
      avgCheckIn,
      avgWorkHours,
      onTimePercentage,
      daysPresent: `${presentRecords.length} Days`
    }
  }

  const stats = calculateStats()
  const statsArray = [
    { id: 1, label: 'Avg. Check-In', value: stats.avgCheckIn },
    { id: 2, label: 'Avg. Work Hours', value: stats.avgWorkHours },
    { id: 3, label: 'On-Time Arrival', value: stats.onTimePercentage },
    { id: 4, label: 'Days Present', value: stats.daysPresent }
  ]

  const formatTimeOnly = (dateString) => {
    if (!dateString) return '—'
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  }

  const formatDateOnly = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const calculateWorkHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '—'
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const hours = (end - start) / (1000 * 60 * 60)
    return `${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m`
  }

  const determineStatus = (record) => {
    if (!record.check_in) return 'Absent'
    
    const checkIn = new Date(record.check_in)
    const checkInMinutes = checkIn.getHours() * 60 + checkIn.getMinutes()
    
    if (!record.check_out) {
      return checkInMinutes > 9 * 60 + 30 ? 'Late' : 'Present'
    }
    
    const workHours = (new Date(record.check_out) - checkIn) / (1000 * 60 * 60)
    
    if (workHours < 5) return 'Half Day'
    if (checkInMinutes > 9 * 60 + 30) return 'Late'
    return 'Present'
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-neutral-400">Loading...</div>
      </div>
    )
  }

  // Stats data (remove this old hardcoded data since we calculate from backend)

  // Attendance history data (remove this old data since we fetch from backend)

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
    <div className="p-8">
      {/* Check-in Card */}
      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8 mb-8">
        <div className="flex items-center justify-between">
          {/* Left: Time Display */}
          <div>
            <h2 className="text-2xl font-semibold text-neutral-800 mb-2">{getTimeBasedGreeting()}, {user?.full_name || 'Employee'}!</h2>
            <p className="text-sm text-neutral-400 mb-6">{formatDate(currentTime)}</p>
            <div className="text-5xl font-bold text-neutral-800 tracking-tight">
              {formatTime(currentTime)}
            </div>
          </div>

          {/* Right: Check In/Out Button */}
          <div className="text-center">
            <button 
              onClick={handleCheckIn}
              disabled={isCheckingIn}
              className={`w-32 h-32 rounded-full ${todayAttendance && todayAttendance.check_in && !todayAttendance.check_out ? 'bg-red-100 hover:bg-red-200' : 'bg-blue-100 hover:bg-blue-200'} flex items-center justify-center transition-colors mb-3 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="text-center">
                <svg className={`w-12 h-12 ${todayAttendance && todayAttendance.check_in && !todayAttendance.check_out ? 'text-red-600' : 'text-blue-600'} mx-auto mb-2`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a5 5 0 0 1 5 5v2a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z"/>
                  <path d="M12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"/>
                  <circle cx="12" cy="12" r="1" fill="currentColor"/>
                </svg>
                <span className={`text-sm font-semibold ${todayAttendance && todayAttendance.check_in && !todayAttendance.check_out ? 'text-red-600' : 'text-blue-600'}`}>
                  {isCheckingIn ? 'Processing...' : (todayAttendance && todayAttendance.check_in && !todayAttendance.check_out ? 'Check Out' : 'Check In')}
                </span>
              </div>
            </button>
            <p className="text-xs text-neutral-400">
              {todayAttendance && todayAttendance.check_in ? 
                (todayAttendance.check_out ? `Checked out at ${formatTimeOnly(todayAttendance.check_out)}` : `Checked in at ${formatTimeOnly(todayAttendance.check_in)}`) : 
                'You have not checked in yet'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statsArray.map((stat) => (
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
                {attendanceHistory.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-neutral-500">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  attendanceHistory.map((record) => {
                    const status = determineStatus(record)
                    return (
                      <tr key={record._id} className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors">
                        <td className="py-4 px-6 text-sm text-neutral-800">{formatDateOnly(record.date)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{formatTimeOnly(record.check_in)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{formatTimeOnly(record.check_out)}</td>
                        <td className="py-4 px-6 text-sm text-neutral-600">{calculateWorkHours(record.check_in, record.check_out)}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(status)}`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeAttendancePage
