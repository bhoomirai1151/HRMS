import { useState, useEffect } from 'react'
import performanceService from '../../../services/performanceService'

function HRGoalsTab({ onUpdate }) {
  const [goals, setGoals] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPriority, setFilterPriority] = useState('')

  const [formData, setFormData] = useState({
    employee_id: '',
    title: '',
    description: '',
    category: 'individual',
    priority: 'medium',
    start_date: new Date().toISOString().split('T')[0],
    due_date: '',
    kpis: []
  })

  useEffect(() => {
    fetchGoals()
    fetchEmployees()
  }, [filterStatus, filterPriority])

  const fetchGoals = async () => {
    setIsLoading(true)
    const filters = {}
    if (filterStatus) filters.status = filterStatus
    if (filterPriority) filters.priority = filterPriority

    const response = await performanceService.getAllGoals(filters)
    if (response.success) {
      setGoals(response.data)
    }
    setIsLoading(false)
  }

  const fetchEmployees = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/hr/employees', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      })
      if (response.ok) {
        const result = await response.json()
        
        // Handle different response structures
        if (Array.isArray(result)) {
          setEmployees(result)
        } else if (result.success && result.data) {
          // Check if data.employees exists (which it does based on console log)
          if (Array.isArray(result.data.employees)) {
            setEmployees(result.data.employees)
          } 
          // If data is an array
          else if (Array.isArray(result.data)) {
            setEmployees(result.data)
          }
          else {
            console.error('Unexpected data structure:', result.data)
            setEmployees([])
          }
        } else if (result.data && Array.isArray(result.data)) {
          setEmployees(result.data)
        } else if (result.employees && Array.isArray(result.employees)) {
          setEmployees(result.employees)
        } else {
          console.error('Unexpected employees response format:', result)
          setEmployees([])
        }
      } else {
        console.error('Failed to fetch employees, status:', response.status)
        setEmployees([])
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error)
      setEmployees([])
    }
  }

  const handleCreate = async () => {
    // Validate required fields
    if (!formData.employee_id || !formData.title || !formData.description || !formData.start_date || !formData.due_date) {
      alert('Please fill in all required fields')
      return
    }

    const goalData = {
      ...formData,
      start_date: new Date(formData.start_date).toISOString(),
      due_date: new Date(formData.due_date).toISOString()
    }

    const response = await performanceService.createGoal(goalData)
    if (response.success) {
      alert('Goal created successfully!')
      setShowCreateModal(false)
      resetForm()
      fetchGoals()
      if (onUpdate) onUpdate()
    } else {
      alert('Error: ' + response.message)
    }
  }

  const handleUpdate = async () => {
    const updateData = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      priority: formData.priority,
      status: formData.status,
      progress: formData.progress,
      due_date: new Date(formData.due_date).toISOString(),
      notes: formData.notes
    }

    const response = await performanceService.updateGoal(selectedGoal._id, updateData)
    if (response.success) {
      alert('Goal updated successfully!')
      setShowEditModal(false)
      resetForm()
      fetchGoals()
      if (onUpdate) onUpdate()
    } else {
      alert('Error: ' + response.message)
    }
  }

  const handleDelete = async (goalId) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      const response = await performanceService.deleteGoal(goalId)
      if (response.success) {
        alert('Goal deleted successfully!')
        fetchGoals()
        if (onUpdate) onUpdate()
      } else {
        alert('Error: ' + response.message)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      employee_id: '',
      title: '',
      description: '',
      category: 'individual',
      priority: 'medium',
      start_date: new Date().toISOString().split('T')[0],
      due_date: '',
      kpis: []
    })
    setSelectedGoal(null)
  }

  const openEditModal = (goal) => {
    setSelectedGoal(goal)
    setFormData({
      ...goal,
      start_date: new Date(goal.start_date).toISOString().split('T')[0],
      due_date: new Date(goal.due_date).toISOString().split('T')[0]
    })
    setShowEditModal(true)
  }

  const getStatusBadge = (status) => {
    const badges = {
      not_started: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    }
    return badges[status] || 'bg-gray-100 text-gray-700'
  }

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-orange-100 text-orange-700',
      critical: 'bg-red-100 text-red-700'
    }
    return badges[priority] || 'bg-gray-100 text-gray-700'
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#031e3e]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
          >
            <option value="">All Status</option>
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
        >
          <span>+</span>
          Create Goal
        </button>
      </div>

      {/* Goals List */}
      <div className="space-y-3">
        {goals.length === 0 ? (
          <div className="text-center py-12 text-neutral-500">
            No goals found. Create your first goal!
          </div>
        ) : (
          goals.map((goal) => (
            <div key={goal._id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-neutral-800">{goal.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(goal.status)}`}>
                      {goal.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityBadge(goal.priority)}`}>
                      {goal.priority}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 mb-2">{goal.description}</p>
                  <div className="flex items-center gap-4 text-sm text-neutral-500">
                    <span>👤 {goal.employee_name}</span>
                    <span>📅 Due: {new Date(goal.due_date).toLocaleDateString()}</span>
                    <span>📊 Progress: {goal.progress}%</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(goal)}
                    className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(goal._id)}
                    className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-neutral-800 mb-4">Create New Goal</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Employee</label>
                <select
                  value={formData.employee_id}
                  onChange={(e) => setFormData({...formData, employee_id: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  required
                >
                  <option value="">Select Employee</option>
                  {Array.isArray(employees) && employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Goal Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  placeholder="e.g., Increase sales by 20%"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  rows="3"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  >
                    <option value="individual">Individual</option>
                    <option value="team">Team</option>
                    <option value="company">Company</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  resetForm()
                }}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedGoal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-neutral-800 mb-4">Edit Goal</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Goal Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Progress (%)</label>
                  <input
                    type="number"
                    value={formData.progress}
                    onChange={(e) => setFormData({...formData, progress: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e]"
                  rows="2"
                  placeholder="Optional notes..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false)
                  resetForm()
                }}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors"
              >
                Update Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HRGoalsTab
