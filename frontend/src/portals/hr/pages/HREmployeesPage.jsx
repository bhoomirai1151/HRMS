import { useState } from 'react'
import EmployeeTable from '../../../pages/EmployeeTable'
import EmployeeForm from '../components/EmployeeForm'
import { hrService } from '../../../services/hrService'

function HREmployeesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleAddEmployee = async (formData) => {
    try {
      setIsSubmitting(true)
      const response = await hrService.createEmployee(formData)
      
      if (response.success) {
        alert('Employee added successfully!')
        setShowAddModal(false)
        setRefreshKey(prev => prev + 1) // Refresh the table
      } else {
        alert('Failed to add employee: ' + (response.message || 'Unknown error'))
      }
    } catch (error) {
      alert('Error adding employee: ' + (error.message || 'Unknown error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-8">
      {/* Search Bar and Add Button */}
      <div className="flex items-center justify-between mb-6">
        {/* Search Input */}
        <div className="relative w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg 
              className="w-5 h-5 text-neutral-400" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          
          <input
            type="text"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-lg
                       text-sm text-neutral-800 placeholder-neutral-400
                       focus:border-primary focus:ring-1 focus:ring-primary
                       transition-colors duration-200"
          />
        </div>
        
        {/* Add Employee Button */}
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#031e3e] text-white rounded-lg font-medium hover:bg-[#031e3e]/90 transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Employee
        </button>
      </div>
  
      {/* Employee Table */}
      <EmployeeTable searchQuery={searchQuery} key={refreshKey} />

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-neutral-800 mb-6">Add New Employee</h2>
              <EmployeeForm 
                onSubmit={handleAddEmployee}
                onCancel={() => setShowAddModal(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HREmployeesPage
