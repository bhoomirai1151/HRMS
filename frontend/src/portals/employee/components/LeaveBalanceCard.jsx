function LeaveBalanceCard({ leaveType, available, total, iconType, iconBg, iconColor }) {
  // Function to render different icons
  const renderIcon = () => {
    const iconClass = `w-5 h-5 ${iconColor}`
    
    switch(iconType) {
      case 'sun':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
        )
      case 'thermometer':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
          </svg>
        )
      case 'briefcase':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-green-50 rounded-xl p-5">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 ${iconBg} rounded-lg flex items-center justify-center`}>
          {renderIcon()}
        </div>
      </div>

      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-3xl font-semibold text-neutral-800">{available}</span>
        <span className="text-sm text-neutral-400">of {total} Days</span>
      </div>

      <p className="text-sm text-neutral-600">{leaveType}</p>
    </div>
  )
}

export default LeaveBalanceCard
