function Logo() {
  return (
    <div className="flex items-center justify-center mb-6">
      {/* Logo container with light green background */}
      <div className="w-14 h-14 bg-green-50 rounded-lg flex items-center justify-center">
        {/* Hexagon icon */}
        <svg 
          className="w-7 h-7 text-green-600" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <polygon points="12 2 2 7 2 17 12 22 22 17 22 7 12 2" />
        </svg>
      </div>
    </div>
  )
}

export default Logo
