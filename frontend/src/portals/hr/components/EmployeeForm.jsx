import { useState } from 'react'

function EmployeeForm({ onSubmit, onCancel, initialData = null }) {
  const [formData, setFormData] = useState({
    full_name: initialData?.full_name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    position: initialData?.position || '',
    department: initialData?.department || '',
    hire_date: initialData?.hire_date || new Date().toISOString().split('T')[0]
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required'
    if (!formData.position.trim()) newErrors.position = 'Position is required'
    if (!formData.department.trim()) newErrors.department = 'Department is required'
    if (!formData.hire_date) newErrors.hire_date = 'Hire date is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onSubmit(formData)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.full_name ? 'border-red-500' : 'border-neutral-300'
          }`}
          placeholder="John Doe"
        />
        {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.email ? 'border-red-500' : 'border-neutral-300'
          }`}
          placeholder="john.doe@company.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Phone <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.phone ? 'border-red-500' : 'border-neutral-300'
          }`}
          placeholder="9876543210"
        />
        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
      </div>

      {/* Position */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Position <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="position"
          value={formData.position}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.position ? 'border-red-500' : 'border-neutral-300'
          }`}
          placeholder="Software Engineer"
        />
        {errors.position && <p className="text-red-500 text-xs mt-1">{errors.position}</p>}
      </div>

      {/* Department */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Department <span className="text-red-500">*</span>
        </label>
        <select
          name="department"
          value={formData.department}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.department ? 'border-red-500' : 'border-neutral-300'
          }`}
        >
          <option value="">Select Department</option>
          <option value="Engineering">Engineering</option>
          <option value="Operations">Operations</option>
          <option value="Human Resources">Human Resources</option>
          <option value="Sales">Sales</option>
          <option value="Marketing">Marketing</option>
          <option value="Finance">Finance</option>
        </select>
        {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
      </div>

      {/* Hire Date */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          Hire Date <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          name="hire_date"
          value={formData.hire_date}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] ${
            errors.hire_date ? 'border-red-500' : 'border-neutral-300'
          }`}
        />
        {errors.hire_date && <p className="text-red-500 text-xs mt-1">{errors.hire_date}</p>}
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-[#031e3e] text-white rounded-lg font-medium hover:bg-[#031e3e]/90 transition-colors"
        >
          {initialData ? 'Update Employee' : 'Add Employee'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 bg-neutral-200 text-neutral-700 rounded-lg font-medium hover:bg-neutral-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default EmployeeForm
