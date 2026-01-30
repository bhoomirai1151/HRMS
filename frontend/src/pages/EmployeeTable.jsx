import { useState, useEffect } from 'react'
import { hrService } from '../services/hrService'

function EmployeeTable({ onNavigate, searchQuery = '' }) {
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch employees from backend
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setIsLoading(true)
        const response = await hrService.getEmployees()
        if (response.success) {
          // Transform backend data to match UI format
          const transformedEmployees = response.data.employees.map(emp => ({
            id: emp._id,
            name: emp.full_name,
            email: emp.email,
            department: emp.department,
            role: emp.position,
            status: 'Active',
            avatar: emp.full_name.split(' ').map(n => n[0]).join('').toUpperCase(),
            avatarColor: getRandomColor()
          }))
          setEmployees(transformedEmployees)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEmployees()
  }, [])

  // Helper function for avatar colors
  const getRandomColor = () => {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500', 'bg-indigo-500']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // Filter employees based on search query
  const filteredEmployees = employees.filter((employee) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      employee.name.toLowerCase().includes(searchLower) ||
      employee.email.toLowerCase().includes(searchLower) ||
      (employee.department && employee.department.toLowerCase().includes(searchLower)) ||
      (employee.role && employee.role.toLowerCase().includes(searchLower))
    )
  })

  // Function to highlight search text
  const highlightText = (text, query) => {
    if (!query) return text
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <span key={index} className="bg-blue-200 text-neutral-900 font-medium px-1 rounded">{part}</span>
        : part
    )
  }

  // Function to handle employee name click
  const handleEmployeeClick = (employeeId) => {
    onNavigate('employee-profile', employeeId)
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8">
        <div className="flex justify-center items-center">
          <div className="text-neutral-400">Loading employees...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8">
        <div className="text-red-500">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-100 shadow-sm">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-neutral-100">
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Employee Name
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Department
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Role
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-4 px-6 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 px-6 text-center text-neutral-500">
                  {searchQuery ? `No employees found matching "${searchQuery}"` : 'No employees available'}
                </td>
              </tr>
            ) : (
              filteredEmployees.map((employee) => (
              <tr 
                key={employee.id} 
                className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors"
              >
                {/* Employee Name Column */}
                <td className="py-4 px-6">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-3 mb-1">
                      {/* Avatar */}
                      <div className={`w-10 h-10 ${employee.avatarColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white text-sm font-medium">{employee.avatar}</span>
                      </div>
                      {/* Name - now clickable */}
                      <button
                        onClick={() => handleEmployeeClick(employee.id)}
                        className="text-sm font-medium text-neutral-800 hover:text-primary transition-colors text-left"
                      >
                        {highlightText(employee.name, searchQuery)}
                      </button>
                    </div>
                    {/* Email */}
                    <span className="text-xs text-neutral-400 ml-[52px]">{employee.email}</span>
                  </div>
                </td>

                {/* Department Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{highlightText(employee.department, searchQuery)}</span>
                </td>

                {/* Role Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{highlightText(employee.role, searchQuery)}</span>
                </td>

                {/* Status Column */}
                <td className="py-4 px-6">
                  <span 
                    className={`
                      inline-flex px-3 py-1 rounded-full text-xs font-medium
                      ${employee.status === 'Active' 
                        ? 'bg-green-50 text-green-700' 
                        : employee.status === 'On Leave'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-neutral-100 text-neutral-600'
                      }
                    `}
                  >
                    {employee.status}
                  </span>
                </td>

                {/* Action Column */}
                <td className="py-4 px-6">
                  <button className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="1.5"/>
                      <circle cx="12" cy="6" r="1.5"/>
                      <circle cx="12" cy="18" r="1.5"/>
                    </svg>
                  </button>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default EmployeeTable
