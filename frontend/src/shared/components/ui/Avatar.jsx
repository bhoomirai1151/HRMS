function Avatar({ 
  initials, 
  src, 
  alt = '', 
  size = 'md', 
  color = 'bg-blue-500',
  className = '' 
}) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg'
  }
  
  const baseStyles = 'rounded-full flex items-center justify-center flex-shrink-0'
  
  if (src) {
    return (
      <img 
        src={src} 
        alt={alt}
        className={`${baseStyles} ${sizes[size]} ${className}`}
      />
    )
  }
  
  return (
    <div className={`${baseStyles} ${sizes[size]} ${color} ${className}`}>
      <span className="text-white font-medium">{initials}</span>
    </div>
  )
}

export default Avatar
