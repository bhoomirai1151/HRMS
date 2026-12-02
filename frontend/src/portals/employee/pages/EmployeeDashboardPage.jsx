import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'
import { employeeService } from '../../../services/employeeService'
import QuickActionCard from '../components/QuickActionCard'
import LeaveBalanceCard from '../components/LeaveBalanceCard'
import RecentAttendanceCard from '../components/RecentAttendanceCard'

function EmployeeDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [leaveRequests, setLeaveRequests] = useState([])
  const [attendance, setAttendance] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      if (!user?._id) return
      
      try {
        setIsLoading(true)
        
        // Fetch profile
        const profileRes = await employeeService.getProfile(user._id)
        if (profileRes.success) {
          setProfile(profileRes.data)
        }
        
        // Fetch leave requests
        const leavesRes = await employeeService.getLeaveRequests(user._id)
        if (leavesRes.success) {
          setLeaveRequests(leavesRes.data.requests || [])
        }
        
        // Fetch recent attendance (last 7 days)
        const endDate = new Date().toISOString().split('T')[0]
        const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        const attendanceRes = await employeeService.getAttendance(user._id, startDate, endDate)
        if (attendanceRes.success) {
          setAttendance(attendanceRes.data.records || [])
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [user])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-neutral-400">Loading...</div>
      </div>
    )
  }
  
  // Quick actions data
  const quickActions = [
    {
      id: 1,
      title: 'Apply Leave',
      subtitle: 'Request time off or sick leave',
      iconType: 'calendar-check',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-700'
    },
    {
      id: 2,
      title: 'Mark Attendance',
      subtitle: 'Check-in or view logs',
      iconType: 'check-circle',
      bgColor: 'bg-green-100',
      textColor: 'text-green-700'
    },
    {
      id: 3,
      title: 'My Documents',
      subtitle: 'Payslips and tax forms',
      iconType: 'file-text',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-700'
    },
  ]

  // Calculate leave balances from leave requests
  const calculateLeaveBalances = () => {
    const leaveTypes = {
      'sick': { total: 10, used: 0, displayName: 'Sick Leave', iconType: 'thermometer' },
      'casual': { total: 8, used: 0, displayName: 'Casual Leave', iconType: 'briefcase' },
      'earned': { total: 20, used: 0, displayName: 'Earned Leave', iconType: 'sun' }
    }

    leaveRequests.forEach(request => {
      if (request.status === 'approved' && leaveTypes[request.leave_type]) {
        const startDate = new Date(request.start_date)
        const endDate = new Date(request.end_date)
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
        leaveTypes[request.leave_type].used += days
      }
    })

    return Object.entries(leaveTypes).map(([type, data], index) => ({
      id: index + 1,
      leaveType: data.displayName,
      available: String(data.total - data.used).padStart(2, '0'),
      total: String(data.total).padStart(2, '0'),
      iconType: data.iconType,
      iconBg: 'bg-green-200',
      iconColor: 'text-green-700'
    }))
  }

  const leaveBalances = calculateLeaveBalances()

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


  return (
    <div className="p-8">
      {/* Greeting Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-800 mb-2">{getTimeBasedGreeting()}, {user?.full_name || 'Employee'}</h2>
        <p className="text-neutral-500">Here's what's happening with you today.</p>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {quickActions.map((action) => (
          <QuickActionCard
            key={action.id}
            title={action.title}
            subtitle={action.subtitle}
            iconType={action.iconType}
            bgColor={action.bgColor}
            textColor={action.textColor}
            onClick={() => {
              if (action.id === 1) navigate('/employee/leaves')
              else if (action.id === 2) navigate('/employee/attendance')
              else if (action.id === 3) navigate('/employee/documents')
            }}
          />
        ))}
      </div>

      {/* Two Column Layout for Leave Balance and Recent Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Leave Balance */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-neutral-800">Leave Balance</h3>
            <button className="text-sm text-blue-500 hover:text-blue-600">View Details</button>
          </div>

          <div className="space-y-4">
            {leaveBalances.map((leave) => (
              <LeaveBalanceCard
                key={leave.id}
                leaveType={leave.leaveType}
                available={leave.available}
                total={leave.total}
                iconType={leave.iconType}
                iconBg={leave.iconBg}
                iconColor={leave.iconColor}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Recent Attendance */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-neutral-800">Recent Attendance</h3>
            <button className="text-sm text-blue-500 hover:text-blue-600">View Logs</button>
          </div>

          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
            <RecentAttendanceCard />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeDashboardPage
