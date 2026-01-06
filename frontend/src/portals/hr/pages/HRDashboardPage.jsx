import StatCard from '../components/StatCard'
import LeaveRequestTable from '../components/LeaveRequestTable'

function HRDashboardPage() {
  const stats = [
    {
      id: 1,
      title: 'Total Employees',
      value: '1,248',
      iconType: 'users',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50'
    },
    {
      id: 2,
      title: 'Present Today',
      value: '1,180',
      iconType: 'check',
      iconColor: 'text-green-600',
      iconBg: 'bg-green-50'
    },
    {
      id: 3,
      title: 'Absent Today',
      value: '68',
      iconType: 'x',
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50'
    },
    {
      id: 4,
      title: 'Pending Requests',
      value: '12',
      iconType: 'clock',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-50'
    },
  ]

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
