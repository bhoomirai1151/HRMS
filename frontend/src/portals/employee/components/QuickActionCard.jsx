function QuickActionCard({ title, subtitle, iconType, bgColor, textColor, onClick }) {
  // Function to render different icons
  const renderIcon = () => {
    const iconClass = `w-6 h-6 ${textColor}`
    
    switch(iconType) {
      case 'calendar-check':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
            <polyline points="9 14 11 16 15 12"/>
          </svg>
        )
      case 'check-circle':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        )
      case 'file-text':
        return (
          <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <line x1="10" y1="9" x2="8" y2="9"/>
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <button onClick={onClick} className={`${bgColor} rounded-xl p-6 text-left hover:opacity-90 transition-opacity w-full`}>
      {/* Icon */}
      <div className="mb-4">
        {renderIcon()}
      </div>

      {/* Title */}
      <h3 className={`text-lg font-semibold ${textColor} mb-1`}>{title}</h3>

      {/* Subtitle */}
      <p className={`text-sm ${textColor} opacity-80`}>{subtitle}</p>
    </button>
  )
}

export default QuickActionCard
