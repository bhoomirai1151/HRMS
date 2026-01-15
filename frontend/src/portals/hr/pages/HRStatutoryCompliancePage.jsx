import { useState, useEffect } from 'react'
import { Eye } from 'lucide-react'
import payrollService from '../../../services/payrollService'

function HRStatutoryCompliancePage() {
  const [complianceRecords, setComplianceRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetchCompliance()
  }, [selectedYear])

  const fetchCompliance = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await payrollService.getStatutoryCompliance({ year: selectedYear })
      if (response.success) {
        setComplianceRecords(response.data)
      } else {
        setError(response.message)
      }
    } catch (err) {
      setError('Failed to fetch compliance records')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateCompliance = async (month) => {
    try {
      const response = await payrollService.generateStatutoryCompliance(month, selectedYear)
      if (response.success) {
        fetchCompliance()
      } else {
        alert(response.message)
      }
    } catch (err) {
      alert('Failed to generate compliance report')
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

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-700 border border-yellow-300',
      paid: 'bg-green-100 text-green-700 border border-green-300',
      overdue: 'bg-red-100 text-red-700 border border-red-300'
    }
    return badges[status] || 'bg-gray-100 text-gray-700'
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
          <h1 className="text-2xl font-bold text-neutral-800">Statutory Compliance</h1>
          <p className="text-neutral-600 mt-1">Track PF, ESI, PT, and TDS compliance</p>
        </div>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#031e3e] focus:border-transparent"
        >
          {[2024, 2025, 2026].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Compliance Table */}
      <div className="bg-white rounded-lg border border-neutral-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Month</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">PF</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">ESI</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">PT</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">TDS</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-700 uppercase">Total</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase">Due Date</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-700 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {complianceRecords.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-4 py-8 text-center text-neutral-500">
                    No compliance records for {selectedYear}
                  </td>
                </tr>
              ) : (
                complianceRecords.map((record) => (
                  <tr key={record._id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-neutral-800">
                      {getMonthName(record.month)}
                    </td>
                    <td className="px-4 py-3 text-right text-neutral-700">
                      {formatCurrency(record.pf_total)}
                    </td>
                    <td className="px-4 py-3 text-right text-neutral-700">
                      {formatCurrency(record.esi_total)}
                    </td>
                    <td className="px-4 py-3 text-right text-neutral-700">
                      {formatCurrency(record.professional_tax_total)}
                    </td>
                    <td className="px-4 py-3 text-right text-neutral-700">
                      {formatCurrency(record.tds_deducted)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#031e3e]">
                      {formatCurrency(record.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-neutral-700">
                      {new Date(record.due_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(record.payment_status)}`}>
                        {record.payment_status.charAt(0).toUpperCase() + record.payment_status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center justify-center"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Month Generator */}
      <div className="bg-white rounded-lg border border-neutral-200 p-6">
        <h3 className="text-lg font-semibold text-neutral-800 mb-4">Generate Compliance Report</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }, (_, i) => i + 1).map(month => {
            const exists = complianceRecords.some(r => r.month === month)
            return (
              <button
                key={month}
                onClick={() => handleGenerateCompliance(month)}
                disabled={exists}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  exists
                    ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                    : 'bg-[#031e3e] text-white hover:bg-[#031e3e]/90'
                }`}
              >
                {getMonthName(month)}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HRStatutoryCompliancePage
