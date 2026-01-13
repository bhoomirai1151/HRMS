import { useState, useEffect } from 'react'
import jsPDF from 'jspdf'

function EmployeePayslipsPage() {
  const [payslips, setPayslips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchMyPayslips()
  }, [])

  const fetchMyPayslips = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const token = localStorage.getItem('access_token')
      const response = await fetch('http://127.0.0.1:8000/api/payroll/my-payslips', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to fetch payslips')
      }
      
      const data = await response.json()
      setPayslips(data)
    } catch (err) {
      console.error('Error fetching payslips:', err)
      setError(err.message || 'Failed to fetch payslips')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPayslip = (payslip) => {
    const doc = new jsPDF()
    
    // Company header
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('PAYSLIP', 105, 20, { align: 'center' })
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(payslip.company_name || "BHOOMI'S HRMS", 105, 28, { align: 'center' })
    doc.text(payslip.company_address || 'Company Address', 105, 33, { align: 'center' })
    
    // Month and Year
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const month = months[payslip.month - 1]
    const year = payslip.year
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text(`Pay Period: ${month} ${year}`, 105, 42, { align: 'center' })
    
    // Employee information box
    doc.setFillColor(240, 240, 240)
    doc.rect(15, 50, 180, 30, 'F')
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Employee Information', 20, 58)
    
    doc.setFont('helvetica', 'normal')
    doc.text(`Name: ${payslip.employee_name}`, 20, 65)
    doc.text(`Employee ID: ${payslip.employee_id}`, 20, 70)
    doc.text(`Payslip Number: ${payslip.payslip_number || 'N/A'}`, 20, 75)
    
    // Earnings section
    doc.setFont('helvetica', 'bold')
    doc.text('Earnings', 20, 90)
    
    doc.setFont('helvetica', 'normal')
    let yPos = 97
    
    if (payslip.earnings && payslip.earnings.length > 0) {
      payslip.earnings.forEach(earning => {
        const name = earning.name || earning.component || 'Unknown'
        const amount = earning.amount ?? 0
        doc.text(name, 25, yPos)
        doc.text(`₹${amount.toFixed(2)}`, 170, yPos, { align: 'right' })
        yPos += 6
      })
    } else {
      doc.text('No earnings data', 25, yPos)
      yPos += 6
    }
    
    // Total Earnings
    doc.setFont('helvetica', 'bold')
    doc.text('Total Earnings:', 25, yPos + 3)
    const totalEarnings = payslip.total_earnings ?? payslip.gross_salary ?? 0
    doc.text(`₹${totalEarnings.toFixed(2)}`, 170, yPos + 3, { align: 'right' })
    
    // Deductions section
    yPos += 15
    doc.setFont('helvetica', 'bold')
    doc.text('Deductions', 20, yPos)
    
    doc.setFont('helvetica', 'normal')
    yPos += 7
    
    if (payslip.deductions && payslip.deductions.length > 0) {
      payslip.deductions.forEach(deduction => {
        const name = deduction.name || deduction.component || 'Unknown'
        const amount = deduction.amount ?? 0
        doc.text(name, 25, yPos)
        doc.text(`₹${amount.toFixed(2)}`, 170, yPos, { align: 'right' })
        yPos += 6
      })
    } else {
      doc.text('No deductions', 25, yPos)
      yPos += 6
    }
    
    // Total Deductions
    doc.setFont('helvetica', 'bold')
    doc.text('Total Deductions:', 25, yPos + 3)
    const totalDeductions = payslip.total_deductions ?? 0
    doc.text(`₹${totalDeductions.toFixed(2)}`, 170, yPos + 3, { align: 'right' })
    
    // Net Pay - highlighted box
    yPos += 15
    doc.setFillColor(220, 240, 255)
    doc.rect(15, yPos - 5, 180, 12, 'F')
    
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('Net Pay:', 25, yPos + 2)
    const netPay = payslip.net_pay ?? payslip.net_salary ?? 0
    doc.text(`₹${netPay.toFixed(2)}`, 170, yPos + 2, { align: 'right' })
    
    // Footer
    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.text('This is a computer-generated payslip and does not require a signature.', 105, 280, { align: 'center' })
    
    // Download
    const fileName = `Payslip_${payslip.employee_name.replace(/\s+/g, '_')}_${month}_${year}.pdf`
    doc.save(fileName)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount) => {
    const value = amount ?? 0
    return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading payslips...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
        <button
          onClick={fetchMyPayslips}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Payslips</h1>
        <p className="text-gray-600 mt-1">View and download your salary payslips</p>
      </div>

      {payslips.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No payslips available</h3>
          <p className="mt-1 text-sm text-gray-500">Your payslips will appear here once they are generated.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pay Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Generated On
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Earnings
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Deductions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Net Pay
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payslips.map((payslip) => {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                const payPeriod = `${months[payslip.month - 1]} ${payslip.year}`
                const totalEarnings = payslip.total_earnings ?? payslip.gross_salary ?? 0
                const netPay = payslip.net_pay ?? payslip.net_salary ?? 0
                
                return (
                  <tr key={payslip._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {payPeriod}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(payslip.generated_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">
                        {formatCurrency(totalEarnings)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-red-600">
                        {formatCurrency(payslip.total_deductions)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-blue-600">
                        {formatCurrency(netPay)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleDownloadPayslip(payslip)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default EmployeePayslipsPage
