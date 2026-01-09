import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import payrollService from '../../../services/payrollService'
import { hrService } from '../../../services/hrService'
import SalaryStructureCard from '../components/SalaryStructureCard'
import SalaryStructureForm from '../components/SalaryStructureForm'

function HRSalaryStructurePage() {
  const { user } = useAuth()
  const [structures, setStructures] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingStructure, setEditingStructure] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Fetch structures
      const structuresResponse = await payrollService.getAllSalaryStructures()
      if (structuresResponse.success) {
        setStructures(Array.isArray(structuresResponse.data) ? structuresResponse.data : [])
      } else {
        setStructures([])
      }
      
      // Fetch employees
      try {
        const employeesResponse = await hrService.getAllEmployees()
        console.log('Employees response:', employeesResponse) // Debug
        
        if (employeesResponse.success) {
          // Backend returns { success: true, data: { employees: [...] } }
          const employeeList = employeesResponse.data?.employees || employeesResponse.data
          setEmployees(Array.isArray(employeeList) ? employeeList : [])
        } else {
          setEmployees([])
        }
      } catch (empErr) {
        console.error('Failed to fetch employees:', empErr)
        setEmployees([])
      }
      
    } catch (err) {
      console.error('Fetch error:', err)
      setError(err.message || 'Failed to fetch data. Please login again.')
      setStructures([])
      setEmployees([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateStructure = () => {
    setEditingStructure(null)
    setShowForm(true)
  }

  const handleEditStructure = (structure) => {
    setEditingStructure(structure)
    setShowForm(true)
  }

  const handleSubmit = async (formData) => {
    try {
      let response
      if (editingStructure) {
        response = await payrollService.updateSalaryStructure(editingStructure._id, formData)
      } else {
        response = await payrollService.createSalaryStructure(formData)
      }
      
      if (response.success) {
        fetchData()
        setShowForm(false)
        setEditingStructure(null)
      } else {
        alert(response.message)
      }
    } catch (err) {
      alert('Failed to save salary structure')
    }
  }

  const filteredStructures = selectedEmployee
    ? structures.filter(s => s.employee_id === selectedEmployee)
    : structures

  // Group structures by employee
  const structuresByEmployee = filteredStructures.reduce((acc, structure) => {
    if (!acc[structure.employee_id]) {
      acc[structure.employee_id] = []
    }
    acc[structure.employee_id].push(structure)
    return acc
  }, {})

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#031e3e]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Salary Structures</h1>
          <p className="text-neutral-600 mt-1">Manage employee salary components and structures</p>
        </div>
        <button
          onClick={handleCreateStructure}
          className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M12 4v16m8-8H4"/>
          </svg>
          Create Salary Structure
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Filter */}
      <div className="bg-white rounded-lg border border-neutral-200 p-4">
        <label className="block text-sm font-medium text-neutral-700 mb-2">Filter by Employee</label>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] focus:border-transparent min-w-[300px]"
        >
          <option value="">All Employees</option>
          {Array.isArray(employees) && employees.map(emp => (
            <option key={emp._id} value={emp._id}>
              {emp.full_name} - {emp.email}
            </option>
          ))}
        </select>
      </div>

      {/* Structures Grid */}
      {Object.keys(structuresByEmployee).length === 0 ? (
        <div className="bg-white rounded-lg border border-neutral-200 p-12 text-center">
          <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p className="text-neutral-600 mb-4">No salary structures found</p>
          <button
            onClick={handleCreateStructure}
            className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors"
          >
            Create First Structure
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(structuresByEmployee).map(([employeeId, empStructures]) => {
            const employee = employees.find(e => e._id === employeeId)
            return (
              <div key={employeeId} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#031e3e] text-white rounded-full flex items-center justify-center font-semibold">
                    {employee?.full_name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-800">{employee?.full_name || 'Unknown Employee'}</h3>
                    <p className="text-sm text-neutral-600">{employee?.email || ''} • {employee?.designation || ''}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {empStructures
                    .sort((a, b) => new Date(b.effective_from) - new Date(a.effective_from))
                    .map(structure => (
                      <SalaryStructureCard
                        key={structure._id}
                        structure={structure}
                        onEdit={handleEditStructure}
                      />
                    ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <SalaryStructureForm
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingStructure(null)
          }}
          initialData={editingStructure}
          employees={employees}
        />
      )}
    </div>
  )
}

export default HRSalaryStructurePage
