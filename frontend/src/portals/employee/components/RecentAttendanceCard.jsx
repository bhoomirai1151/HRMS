function RecentAttendanceCard() {
  // Sample attendance records
  const attendanceRecords = [
    {
      id: 1,
      day: 'Today',
      date: 'Dec 08, 2024',
      status: 'Present',
      time: '09:02 AM'
    },
    {
      id: 2,
      day: 'Yesterday',
      date: 'Dec 07, 2024',
      status: 'Present',
      time: '08:55 AM'
    },
    {
      id: 3,
      day: 'Tuesday',
      date: 'Dec 06, 2024',
      status: 'Present',
      time: '09:10 AM'
    },
    {
      id: 4,
      day: 'Monday',
      date: 'Dec 05, 2024',
      status: 'Present',
      time: '09:00 AM'
    },
  ]

  return (
    <div className="space-y-3">
      {attendanceRecords.map((record) => (
        <div 
          key={record.id}
          className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-b-0"
        >
          {/* Left: Day and Date */}
          <div>
            <p className="text-sm font-medium text-neutral-800">{record.day}</p>
            <p className="text-xs text-neutral-400">{record.date}</p>
          </div>

          {/* Right: Status Badge and Time */}
          <div className="flex items-center gap-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
              {record.status}
            </span>
            <span className="text-sm text-neutral-600 w-20 text-right">{record.time}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RecentAttendanceCard
