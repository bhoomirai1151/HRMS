import { useState } from 'react'
import EmployeeSidebar from '../components/EmployeeSidebar'
import EmployeeHeader from '../components/EmployeeHeader'
import QuickActionCard from '../components/QuickActionCard'
import LeaveBalanceCard from '../components/LeaveBalanceCard'
import RecentAttendanceCard from '../components/RecentAttendanceCard'
import EmployeeLeavesPage from './EmployeeLeavesPage'
import EmployeeAttendancePage from './EmployeeAttendancePage'
import EmployeeDocumentsPage from './EmployeeDocumentsPage'

function EmployeeDashboardPage({ onLogout }) {
  const [currentPage, setCurrentPage] = useState('dashboard')

  // Handle navigation
  const handleNavigate = (page) => {
    setCurrentPage(page)
  }

  // Render the appropriate page based on currentPage state
  if (currentPage === 'leaves') {
    return <EmployeeLeavesPage onNavigate={handleNavigate} onLogout={onLogout} />
  }

  if (currentPage === 'attendance') {
    return <EmployeeAttendancePage onNavigate={handleNavigate} onLogout={onLogout} />
  }

  if (currentPage === 'documents') {
    return <EmployeeDocumentsPage onNavigate={handleNavigate} onLogout={onLogout} />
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

  // Leave balance data
  const leaveBalances = [
    {
      id: 1,
      leaveType: 'Casual Leave',
      available: '08',
      total: '12',
      iconType: 'sun',
      iconBg: 'bg-green-200',
      iconColor: 'text-green-700'
    },
    {
      id: 2,
      leaveType: 'Sick Leave',
      available: '04',
      total: '07',
      iconType: 'thermometer',
      iconBg: 'bg-green-200',
      iconColor: 'text-green-700'
    },
    {
      id: 3,
      leaveType: 'Privilege Leave',
      available: '15',
      total: '18',
      iconType: 'briefcase',
      iconBg: 'bg-green-200',
      iconColor: 'text-green-700'
    },
  ]

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <EmployeeSidebar currentPage={currentPage} onNavigate={handleNavigate} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <EmployeeHeader pageTitle="Self Service" />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          
          {/* Greeting Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-neutral-800 mb-2">Good Morning, Sarah</h2>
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
                  if (action.id === 1) handleNavigate('leaves')
                  else if (action.id === 2) handleNavigate('attendance')
                  else if (action.id === 3) handleNavigate('documents')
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
        </main>
      </div>
    </div>
  )
}

export default EmployeeDashboardPage