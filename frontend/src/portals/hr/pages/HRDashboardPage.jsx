import { useState, useEffect } from 'react'
import StatCard from '../components/StatCard'
import LeaveRequestTable from '../components/LeaveRequestTable'
import { hrService } from '../../../services/hrService'

function HRDashboardPage() {
  const [stats, setStats] = useState([
    {
      id: 1,
      title: 'Total Employees',
      value: '0',
      iconType: 'users',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50'
    },
    {
      id: 2,
      title: 'Present Today',
      value: '0',
      iconType: 'check',
      iconColor: 'text-green-600',
      iconBg: 'bg-green-50'
    },
    {
      id: 3,
      title: 'Absent Today',
      value: '0',
      iconType: 'x',
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50'
    },
    {
      id: 4,
      title: 'Pending Requests',
      value: '0',
      iconType: 'clock',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-50'
    },
  ])

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      // Fetch employees count
      const employeesResponse = await hrService.getEmployees(0, 1)
      if (employeesResponse.success) {
        const totalEmployees = employeesResponse.data.total
        
        // Fetch leave requests for pending count
        const leaveResponse = await hrService.getLeaveRequests('pending')
        const pendingRequests = leaveResponse.success ? leaveResponse.data.leave_requests.length : 0
        
        setStats([
          {
            id: 1,
            title: 'Total Employees',
            value: totalEmployees.toString(),
            iconType: 'users',
            iconColor: 'text-blue-600',
            iconBg: 'bg-blue-50'
          },
          {
            id: 2,
            title: 'Present Today',
            value: Math.floor(totalEmployees * 0.95).toString(),
            iconType: 'check',
            iconColor: 'text-green-600',
            iconBg: 'bg-green-50'
          },
          {
            id: 3,
            title: 'Absent Today',
            value: Math.floor(totalEmployees * 0.05).toString(),
            iconType: 'x',
            iconColor: 'text-orange-600',
            iconBg: 'bg-orange-50'
          },
          {
            id: 4,
            title: 'Pending Requests',
            value: pendingRequests.toString(),
            iconType: 'clock',
            iconColor: 'text-purple-600',
            iconBg: 'bg-purple-50'
          },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
    }
  }

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <StatCard
                key={stat.id}
                title={stat.title}
                value={stat.value}
                iconType={stat.iconType}
                iconColor={stat.iconColor}
                iconBg={stat.iconBg}
              />
            ))}
          </div>

      <LeaveRequestTable />
    </div>
  )
}

export default HRDashboardPage
