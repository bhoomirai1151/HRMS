import { useState, useEffect } from 'react'
import { useAuth } from '../../../shared/hooks/useAuth'
import payrollService from '../../../services/payrollService'
import PayrollTable from '../components/PayrollTable'
import PayrollStatsCard from '../components/PayrollStatsCard'

function HRPayrollPage() {
  const { user } = useAuth()
  const [payrollRecords, setPayrollRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)

  useEffect(() => {
    fetchPayrollRecords()
  }, [selectedMonth, selectedYear])

  const fetchPayrollRecords = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await payrollService.getPayrollRecords({
        month: selectedMonth,
        year: selectedYear
      })
      if (response.success) {
        setPayrollRecords(response.data)
      } else {
        setError(response.message)
      }
    } catch (err) {
      setError('Failed to fetch payroll records')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGeneratePayroll = async () => {
    if (!confirm(`Generate payroll for ${new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long' })} ${selectedYear}?\n\nThis will create payroll records for all employees with active salary structures.`)) {
      return
    }
    
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await payrollService.generateBulkPayroll(selectedMonth, selectedYear)
      
      if (response.success) {
        alert(`Success! Generated ${response.data.length} payroll record(s)`)
        fetchPayrollRecords()
      } else {
        setError(response.message || 'Failed to generate payroll')
        alert('Error: ' + (response.message || 'Failed to generate payroll'))
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to generate payroll'
      setError(errorMsg)
      alert('Error: ' + errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewRecord = (record) => {
    // Navigate to detailed view or show modal
    alert(`View payroll details for ${record.employee_name}`)
  }

  const handleApprove = (record) => {
    setSelectedRecord(record)
    setShowApprovalModal(true)
  }

  const handleProcessPayment = (record) => {
    setSelectedRecord(record)
    setShowPaymentModal(true)
  }

  const confirmApproval = async (approved) => {
    try {
      const response = await payrollService.approvePayroll(selectedRecord._id, {
        status: approved ? 'approved' : 'rejected',
        remarks: ''
      })
      if (response.success) {
        fetchPayrollRecords()
        setShowApprovalModal(false)
        setSelectedRecord(null)
      }
    } catch (err) {
      alert('Failed to approve payroll')
    }
  }

  const confirmPayment = async () => {
    try {
      const response = await payrollService.processPayment(selectedRecord._id, {
        payment_date: new Date().toISOString(),
        payment_method: 'bank_transfer',
        payment_reference: `PAY-${Date.now()}`,
        remarks: 'Salary processed'
      })
      if (response.success) {
        fetchPayrollRecords()
        setShowPaymentModal(false)
        setSelectedRecord(null)
      }
    } catch (err) {
      alert('Failed to process payment')
    }
  }

  const handleStatusChange = async (record, newStatus) => {
    try {
      setIsLoading(true)
      
      if (newStatus === 'approved' || newStatus === 'rejected') {
        // Approval flow
        const response = await payrollService.approvePayroll(record._id, {
          status: newStatus,
          remarks: `Status changed to ${newStatus}`
        })
        if (response.success) {
          fetchPayrollRecords()
        }
      } else if (newStatus === 'paid') {
        // Payment flow
        const response = await payrollService.processPayment(record._id, {
          payment_date: new Date().toISOString(),
          payment_method: 'bank_transfer',
          payment_reference: `PAY-${Date.now()}`,
          remarks: 'Salary processed'
        })
        if (response.success) {
          fetchPayrollRecords()
        }
      } else {
        // Direct status update for draft/pending
        const response = await payrollService.updatePayrollRecord(record._id, {
          status: newStatus
        })
        if (response.success) {
          fetchPayrollRecords()
        }
      }
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.detail || err.message))
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Calculate stats
  const stats = {
    totalRecords: payrollRecords.length,
    totalGross: payrollRecords.reduce((sum, r) => sum + r.gross_salary, 0),
    totalDeductions: payrollRecords.reduce((sum, r) => sum + r.total_deductions, 0),
    totalNet: payrollRecords.reduce((sum, r) => sum + r.payable_salary, 0),
    pending: payrollRecords.filter(r => r.status === 'pending').length,
    approved: payrollRecords.filter(r => r.status === 'approved').length,
    paid: payrollRecords.filter(r => r.status === 'paid').length
  }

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
          <h1 className="text-2xl font-bold text-neutral-800">Payroll Management</h1>
          <p className="text-neutral-600 mt-1">Manage employee salaries and payroll processing</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] focus:border-transparent"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>
                {new Date(2024, m - 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] focus:border-transparent"
          >
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={handleGeneratePayroll}
            className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4"/>
            </svg>
            Generate Payroll
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PayrollStatsCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          }
          title="Total Records"
          value={stats.totalRecords}
          subtext={`${stats.pending} pending, ${stats.approved} approved`}
          color="blue"
        />

        <PayrollStatsCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          }
          title="Gross Salary"
          value={formatCurrency(stats.totalGross)}
          subtext="Total earnings"
          color="green"
        />

        <PayrollStatsCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M20 12H4"/>
            </svg>
          }
          title="Deductions"
          value={formatCurrency(stats.totalDeductions)}
          subtext="PF, Tax, etc."
          color="red"
        />

        <PayrollStatsCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          }
          title="Net Payable"
          value={formatCurrency(stats.totalNet)}
          subtext={`${stats.paid} paid`}
          color="purple"
        />
      </div>

      {/* Payroll Table */}
      <PayrollTable
        payrollRecords={payrollRecords}
        onView={handleViewRecord}
        onApprove={handleApprove}
        onProcessPayment={handleProcessPayment}
        onStatusChange={handleStatusChange}
      />

      {/* Approval Modal */}
      {showApprovalModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-4">Approve Payroll</h3>
            <p className="text-neutral-600 mb-6">
              Approve payroll for <strong>{selectedRecord.employee_name}</strong>?
              <br />
              Net Salary: <strong>{formatCurrency(selectedRecord.payable_salary)}</strong>
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowApprovalModal(false)
                  setSelectedRecord(null)
                }}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmApproval(false)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Reject
              </button>
              <button
                onClick={() => confirmApproval(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-4">Process Payment</h3>
            <p className="text-neutral-600 mb-6">
              Process payment for <strong>{selectedRecord.employee_name}</strong>?
              <br />
              Amount: <strong>{formatCurrency(selectedRecord.payable_salary)}</strong>
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPaymentModal(false)
                  setSelectedRecord(null)
                }}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmPayment}
                className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors"
              >
                Process Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HRPayrollPage
