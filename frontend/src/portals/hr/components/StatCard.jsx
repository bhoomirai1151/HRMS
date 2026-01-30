function StatCard({ title, value, iconColor, iconBg, iconType }) {
  // Function to render different icons based on type
  const renderIcon = () => {
    const iconClass = `w-5 h-5 ${iconColor}`
    
    switch(iconType) {
      case 'users':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        )
      case 'check':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        )
      case 'x':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        )
      case 'clock':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
      {/* Header with title and icon */}
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-medium text-neutral-500">{title}</h3>
        
        {/* Icon container */}
        <div className={`w-10 h-10 ${iconBg} rounded-lg flex items-center justify-center`}>
          {renderIcon()}
        </div>
      </div>

      {/* Value */}
      <p className="text-3xl font-semibold text-neutral-800">{value}</p>
    </div>
  )
}

export default StatCard
