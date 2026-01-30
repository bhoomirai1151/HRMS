function Input({ 
  type = 'text',
  placeholder,
  value,
  onChange,
  name,
  id,
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  ...props
}) {
  const inputStyles = `w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
    error 
      ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
      : 'border-neutral-200 focus:border-[#000116] focus:ring-[#000116]/20'
  } ${disabled ? 'bg-neutral-50 cursor-not-allowed' : 'bg-white'}`

  return (
    <div className={className}>
      {label && (
        <label 
          htmlFor={id || name} 
          className="block text-sm font-medium text-neutral-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        id={id || name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={inputStyles}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export default Input
