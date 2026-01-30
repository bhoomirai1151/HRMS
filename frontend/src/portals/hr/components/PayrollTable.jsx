import { useState } from 'react'

function PayrollTable({ payrollRecords, searchQuery, onView, onApprove, onProcessPayment, onStatusChange, onEdit, onDelete }) {
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  const handleStatusChange = (record, newStatus) => {
    if (confirm(`Change ${record.employee_name}'s payroll status to ${newStatus}?`)) {
      if (onStatusChange) {
        onStatusChange(record, newStatus)
      }
    }
  }

  const handleDelete = (record) => {
    if (confirm(`Are you sure you want to delete payroll for ${record.employee_name}?\n\nThis will also delete the associated payslip if generated.`)) {
      if (onDelete) {
        onDelete(record)
      }
    }
  }

  // Function to highlight search text with light blue background and shadow
  const highlightText = (text, query) => {
    if (!query || !text) return text
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <span key={index} className="bg-blue-100 text-blue-900 font-medium px-2 py-0.5 rounded shadow-sm hover:shadow-md transition-shadow">{part}</span>
        : part
    )
  }

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'bg-gray-100 text-gray-700 border border-gray-300',
      pending: 'bg-yellow-100 text-yellow-700 border border-yellow-300',
      approved: 'bg-green-100 text-green-700 border border-green-300',
      paid: 'bg-blue-100 text-blue-700 border border-blue-300',
      rejected: 'bg-red-100 text-red-700 border border-red-300'
    }
    return badges[status] || 'bg-gray-100 text-gray-700'
  }

  const getMonthName = (month) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months[month - 1]
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const filteredRecords = payrollRecords.filter(record => {
    if (selectedMonth && record.month !== parseInt(selectedMonth)) return false
    if (selectedStatus && record.status !== selectedStatus) return false
    return true
  })

  return (
    <div className="bg-white rounded-lg border border-neutral-200">
      {/* Filters */}
      <div className="p-4 border-b border-neutral-200 flex gap-4">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
        >
          <option value="">All Months</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => (
            <option key={m} value={m}>{getMonthName(m)}</option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#000116] focus:border-transparent"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="paid">Paid</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Employee</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Month</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Days</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">Gross</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">Deductions</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">Net Salary</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-700 uppercase">Status</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-neutral-500">
                  No payroll records found
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr key={record._id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-neutral-800">{highlightText(record.employee_name, searchQuery)}</p>
                      <p className="text-xs text-neutral-500">{highlightText(record.employee_email, searchQuery)}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">
                    {getMonthName(record.month)} {record.year}
                  </td>
                  <td className="px-4 py-3 text-neutral-700">
                    <span className="text-green-600 font-medium">{record.days_present}</span> / {record.days_in_month}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-neutral-800">
                    {formatCurrency(record.gross_salary)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-red-600">
                    {formatCurrency(record.total_deductions)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#000116]">
                    {formatCurrency(record.payable_salary)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={record.status}
                      onChange={(e) => handleStatusChange(record, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(record.status)} cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#000116]`}
                    >
                      <option value="draft">Draft</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="paid">Paid</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onView(record)}
                        className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="View Details"
                      >
                        View
                      </button>
                      {onEdit && (
                        <button
                          onClick={() => onEdit(record)}
                          className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded transition-colors"
                          title="Edit Payroll"
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => handleDelete(record)}
                          className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete Payroll"
                        >
                          Delete
                        </button>
                      )}
                    </div>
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

export default PayrollTable
