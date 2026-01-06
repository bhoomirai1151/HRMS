function EmployeeTable({ onNavigate }) {
  // Sample employee data
  const employees = [
    {
      id: 1,
      name: 'Michael Chen',
      email: 'michael.c@lumina.co',
      department: 'Engineering',
      role: 'Senior Developer',
      status: 'Active',
      avatar: 'MC',
      avatarColor: 'bg-blue-500'
    },
    {
      id: 2,
      name: 'Emily Davis',
      email: 'emily.d@lumina.co',
      department: 'Design',
      role: 'Product Designer',
      status: 'On Leave',
      avatar: 'ED',
      avatarColor: 'bg-purple-500'
    },
    {
      id: 3,
      name: 'James Wilson',
      email: 'james.w@lumina.co',
      department: 'Marketing',
      role: 'Marketing Lead',
      status: 'Active',
      avatar: 'JW',
      avatarColor: 'bg-orange-500'
    },
    {
      id: 4,
      name: 'Sarah Miller',
      email: 'sarah.m@lumina.co',
      department: 'Human Resources',
      role: 'Recruiter',
      status: 'Active',
      avatar: 'SM',
      avatarColor: 'bg-green-500'
    },
    {
      id: 5,
      name: 'Robert Fox',
      email: 'robert.f@lumina.co',
      department: 'Engineering',
      role: 'QA Engineer',
      status: 'Inactive',
      avatar: 'RF',
      avatarColor: 'bg-red-500'
    },
  ]

  // Function to handle employee name click
  const handleEmployeeClick = (employeeId) => {
    onNavigate('employee-profile', employeeId)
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
            {employees.map((employee) => (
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
                        {employee.name}
                      </button>
                    </div>
                    {/* Email */}
                    <span className="text-xs text-neutral-400 ml-[52px]">{employee.email}</span>
                  </div>
                </td>

                {/* Department Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{employee.department}</span>
                </td>

                {/* Role Column */}
                <td className="py-4 px-6">
                  <span className="text-sm text-neutral-600">{employee.role}</span>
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default EmployeeTable