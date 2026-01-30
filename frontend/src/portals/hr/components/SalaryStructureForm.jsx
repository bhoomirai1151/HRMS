import { useState } from 'react'

function SalaryStructureForm({ onSubmit, onCancel, initialData = null, employees = [] }) {
  const [formData, setFormData] = useState(initialData || {
    employee_id: '',
    basic_salary: 0,
    hra: 0,
    special_allowance: 0,
    transport_allowance: 0,
    medical_allowance: 0,
    other_allowances: 0,
    provident_fund: 0,
    professional_tax: 0,
    income_tax: 0,
    other_deductions: 0,
    effective_from: new Date().toISOString().split('T')[0]
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'employee_id' || name === 'effective_from' ? value : parseFloat(value) || 0
    }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const calculateGross = () => {
    return (
      formData.basic_salary +
      formData.hra +
      formData.special_allowance +
      formData.transport_allowance +
      formData.medical_allowance +
      formData.other_allowances
    )
  }

  const calculateDeductions = () => {
    return (
      formData.provident_fund +
      formData.professional_tax +
      formData.income_tax +
      formData.other_deductions
    )
  }

  const calculateNet = () => {
    return calculateGross() - calculateDeductions()
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.employee_id) newErrors.employee_id = 'Please select an employee'
    if (formData.basic_salary <= 0) newErrors.basic_salary = 'Basic salary must be greater than 0'
    if (!formData.effective_from) newErrors.effective_from = 'Effective date is required'
    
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-800">
            {initialData ? 'Edit Salary Structure' : 'Create Salary Structure'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Employee Selection */}
            {!initialData && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Employee <span className="text-red-500">*</span>
                </label>
                <select
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>
                      {emp.full_name} - {emp.email}
                    </option>
                  ))}
                </select>
                {errors.employee_id && <p className="text-red-500 text-sm mt-1">{errors.employee_id}</p>}
              </div>
            )}

            {/* Effective Date */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Effective From <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="effective_from"
                value={formData.effective_from}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
              {errors.effective_from && <p className="text-red-500 text-sm mt-1">{errors.effective_from}</p>}
            </div>

            {/* Earnings Section */}
            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M12 4v16m8-8H4"/>
                </svg>
                Earnings
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Basic Salary <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="basic_salary"
                value={formData.basic_salary}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
              {errors.basic_salary && <p className="text-red-500 text-sm mt-1">{errors.basic_salary}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">HRA</label>
              <input
                type="number"
                name="hra"
                value={formData.hra}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Special Allowance</label>
              <input
                type="number"
                name="special_allowance"
                value={formData.special_allowance}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Transport Allowance</label>
              <input
                type="number"
                name="transport_allowance"
                value={formData.transport_allowance}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Medical Allowance</label>
              <input
                type="number"
                name="medical_allowance"
                value={formData.medical_allowance}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Other Allowances</label>
              <input
                type="number"
                name="other_allowances"
                value={formData.other_allowances}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            {/* Deductions Section */}
            <div className="md:col-span-2 mt-4">
              <h3 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20 12H4"/>
                </svg>
                Deductions
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Provident Fund</label>
              <input
                type="number"
                name="provident_fund"
                value={formData.provident_fund}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Professional Tax</label>
              <input
                type="number"
                name="professional_tax"
                value={formData.professional_tax}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Income Tax (TDS)</label>
              <input
                type="number"
                name="income_tax"
                value={formData.income_tax}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Other Deductions</label>
              <input
                type="number"
                name="other_deductions"
                value={formData.other_deductions}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
              />
            </div>

            {/* Summary */}
            <div className="md:col-span-2 mt-4 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-neutral-600 mb-1">Gross Salary</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(calculateGross())}</p>
                </div>
                <div>
                  <p className="text-neutral-600 mb-1">Total Deductions</p>
                  <p className="text-lg font-bold text-red-600">{formatCurrency(calculateDeductions())}</p>
                </div>
                <div>
                  <p className="text-neutral-600 mb-1">Net Salary</p>
                  <p className="text-xl font-bold text-[#000116]">{formatCurrency(calculateNet())}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-neutral-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#000116] text-white rounded-lg hover:bg-[#000116]/90 transition-colors"
            >
              {initialData ? 'Update' : 'Create'} Salary Structure
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SalaryStructureForm
