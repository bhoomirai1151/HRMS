function Card({ children, className = '', padding = true, hover = false }) {
  const baseStyles = 'bg-white rounded-xl border border-neutral-100 shadow-sm'
  const paddingClass = padding ? 'p-6' : ''
  const hoverClass = hover ? 'hover:shadow-md transition-shadow' : ''
  
  return (
    <div className={`${baseStyles} ${paddingClass} ${hoverClass} ${className}`}>
      {children}
    </div>
  )
}

export default Card
