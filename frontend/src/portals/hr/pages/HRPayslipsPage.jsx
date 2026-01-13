import { useState, useEffect } from 'react'
import payrollService from '../../../services/payrollService'
import { hrService } from '../../../services/hrService'
import jsPDF from 'jspdf'

function HRPayslipsPage() {
  const [payslips, setPayslips] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [selectedPayslip, setSelectedPayslip] = useState(null)

  useEffect(() => {
    fetchEmployees()
  }, [])

  useEffect(() => {
    if (selectedEmployee) {
      fetchPayslips()
    }
  }, [selectedEmployee])

  const fetchEmployees = async () => {
    try {
      const response = await hrService.getAllEmployees()
      if (response.success) {
        // Backend returns { success: true, data: { employees: [...] } }
        const employeeList = response.data?.employees || response.data || []
        setEmployees(Array.isArray(employeeList) ? employeeList : [])
      } else {
        setEmployees([])
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err)
      setError('Failed to fetch employees')
      setEmployees([])
    }
  }

  const fetchPayslips = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await payrollService.getEmployeePayslips(selectedEmployee)
      if (response.success) {
        setPayslips(response.data)
      } else {
        setError(response.message)
      }
    } catch (err) {
      setError('Failed to fetch payslips')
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

  const getMonthName = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return months[month - 1]
  }

  const handleViewPayslip = (payslip) => {
    setSelectedPayslip(payslip)
  }

  const handleDownloadPayslip = (payslip) => {
    const doc = new jsPDF()
    
    // Company Header
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('PAYSLIP', 105, 20, { align: 'center' })
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('Company Name', 105, 28, { align: 'center' })
    doc.text('Company Address', 105, 33, { align: 'center' })
    
    // Payslip Details
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`Payslip for ${getMonthName(payslip.month)} ${payslip.year}`, 20, 45)
    
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    
    // Employee Info Box
    doc.rect(20, 50, 170, 30)
    doc.text('Employee Name:', 25, 58)
    doc.text(payslip.employee_name || 'N/A', 80, 58)
    
    doc.text('Employee ID:', 25, 65)
    doc.text(payslip.employee_id || 'N/A', 80, 65)
    
    doc.text('Email:', 25, 72)
    doc.text(payslip.employee_email || 'N/A', 80, 72)
    
    // Earnings Section
    let yPos = 90
    doc.setFont('helvetica', 'bold')
    doc.text('EARNINGS', 20, yPos)
    doc.text('AMOUNT', 160, yPos, { align: 'right' })
    
    doc.setFont('helvetica', 'normal')
    yPos += 5
    doc.line(20, yPos, 190, yPos)
    yPos += 7
    
    const earnings = payslip.earnings || []
    earnings.forEach(earning => {
      doc.text(earning.name, 25, yPos)
      doc.text(formatCurrency(earning.amount), 185, yPos, { align: 'right' })
      yPos += 6
    })
    
    yPos += 3
    doc.setFont('helvetica', 'bold')
    doc.text('Total Earnings:', 25, yPos)
    doc.text(formatCurrency(payslip.gross_salary), 185, yPos, { align: 'right' })
    
    // Deductions Section
    yPos += 15
    doc.setFont('helvetica', 'bold')
    doc.text('DEDUCTIONS', 20, yPos)
    doc.text('AMOUNT', 160, yPos, { align: 'right' })
    
    doc.setFont('helvetica', 'normal')
    yPos += 5
    doc.line(20, yPos, 190, yPos)
    yPos += 7
    
    const deductions = payslip.deductions || []
    deductions.forEach(deduction => {
      doc.text(deduction.name, 25, yPos)
      doc.text(formatCurrency(deduction.amount), 185, yPos, { align: 'right' })
      yPos += 6
    })
    
    yPos += 3
    doc.setFont('helvetica', 'bold')
    doc.text('Total Deductions:', 25, yPos)
    doc.text(formatCurrency(payslip.total_deductions), 185, yPos, { align: 'right' })
    
    // Net Pay
    yPos += 15
    doc.setFillColor(240, 240, 240)
    doc.rect(20, yPos - 5, 170, 10, 'F')
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('NET PAY:', 25, yPos)
    doc.text(formatCurrency(payslip.net_salary), 185, yPos, { align: 'right' })
    
    // Footer
    yPos += 20
    doc.setFontSize(9)
    doc.setFont('helvetica', 'italic')
    doc.text('This is a computer-generated payslip and does not require a signature.', 105, yPos, { align: 'center' })
    
    // Download
    doc.save(`Payslip_${payslip.employee_name}_${getMonthName(payslip.month)}_${payslip.year}.pdf`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Payslips</h1>
        <p className="text-neutral-600 mt-1">View and download employee payslips</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Employee Selection */}
      <div className="bg-white rounded-lg border border-neutral-200 p-4">
        <label className="block text-sm font-medium text-neutral-700 mb-2">Select Employee</label>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] focus:border-transparent min-w-[300px]"
        >
          <option value="">-- Select Employee --</option>
          {Array.isArray(employees) && employees.map(emp => (
            <option key={emp._id} value={emp._id}>
              {emp.full_name} - {emp.email}
            </option>
          ))}
        </select>
      </div>

      {/* Payslips List */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#031e3e]"></div>
        </div>
      ) : selectedEmployee ? (
        payslips.length === 0 ? (
          <div className="bg-white rounded-lg border border-neutral-200 p-12 text-center">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <p className="text-neutral-600">No payslips found for this employee</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {payslips.map((payslip) => (
              <div
                key={payslip._id}
                className="bg-white rounded-lg border border-neutral-200 p-5 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleViewPayslip(payslip)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-neutral-800">
                      {getMonthName(payslip.month)} {payslip.year}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Payslip #{payslip.payslip_number}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDownloadPayslip(payslip)
                    }}
                    className="p-2 text-[#031e3e] hover:bg-[#031e3e]/10 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                    </svg>
                  </button>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Gross Salary</span>
                    <span className="font-medium text-green-600">{formatCurrency(payslip.gross_salary)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Deductions</span>
                    <span className="font-medium text-red-600">{formatCurrency(payslip.total_deductions)}</span>
                  </div>
                  <div className="pt-2 border-t border-neutral-200 flex justify-between">
                    <span className="text-sm font-semibold text-neutral-800">Net Salary</span>
                    <span className="font-bold text-[#031e3e]">{formatCurrency(payslip.net_salary)}</span>
                  </div>
                </div>

                <div className="text-xs text-neutral-500">
                  Generated on {new Date(payslip.generated_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-lg border border-neutral-200 p-12 text-center">
          <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <p className="text-neutral-600">Select an employee to view payslips</p>
        </div>
      )}

      {/* Payslip Detail Modal */}
      {selectedPayslip && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <h2 className="text-xl font-bold text-neutral-800">Payslip Details</h2>
                <p className="text-sm text-neutral-600 mt-1">
                  {getMonthName(selectedPayslip.month)} {selectedPayslip.year}
                </p>
              </div>
              <button
                onClick={() => setSelectedPayslip(null)}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-neutral-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Company & Employee Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-neutral-800 mb-2">{selectedPayslip.company_name}</h3>
                  <p className="text-sm text-neutral-600">{selectedPayslip.company_address || 'Company Address'}</p>
                </div>
                <div className="text-right">
                  <h3 className="font-bold text-neutral-800 mb-2">{selectedPayslip.employee_name}</h3>
                  <p className="text-sm text-neutral-600">{selectedPayslip.employee_designation}</p>
                  <p className="text-sm text-neutral-600">{selectedPayslip.employee_department}</p>
                  <p className="text-sm text-neutral-600">{selectedPayslip.employee_email}</p>
                </div>
              </div>

              {/* Earnings */}
              <div>
                <h3 className="font-semibold text-neutral-800 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 4v16m8-8H4"/>
                  </svg>
                  Earnings
                </h3>
                <div className="bg-green-50 rounded-lg p-4 space-y-2">
                  {selectedPayslip.earnings.map((earning, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-neutral-700">{earning.name}</span>
                      <span className="font-medium text-neutral-800">{formatCurrency(earning.amount)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-green-200 flex justify-between font-semibold">
                    <span className="text-neutral-800">Total Earnings</span>
                    <span className="text-green-700">{formatCurrency(selectedPayslip.gross_salary)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions */}
              <div>
                <h3 className="font-semibold text-neutral-800 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M20 12H4"/>
                  </svg>
                  Deductions
                </h3>
                <div className="bg-red-50 rounded-lg p-4 space-y-2">
                  {selectedPayslip.deductions.map((deduction, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-neutral-700">{deduction.name}</span>
                      <span className="font-medium text-neutral-800">{formatCurrency(deduction.amount)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-red-200 flex justify-between font-semibold">
                    <span className="text-neutral-800">Total Deductions</span>
                    <span className="text-red-700">{formatCurrency(selectedPayslip.total_deductions)}</span>
                  </div>
                </div>
              </div>

              {/* Net Salary */}
              <div className="bg-[#031e3e] rounded-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">Net Salary</span>
                  <span className="text-2xl font-bold">{formatCurrency(selectedPayslip.net_salary)}</span>
                </div>
                <p className="text-white/70 text-sm mt-2">
                  Payslip Number: {selectedPayslip.payslip_number}
                </p>
              </div>

              {/* Footer */}
              <div className="text-center text-xs text-neutral-500">
                This is a computer-generated payslip and does not require a signature.
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-neutral-200 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                onClick={() => handleDownloadPayslip(selectedPayslip)}
                className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HRPayslipsPage
