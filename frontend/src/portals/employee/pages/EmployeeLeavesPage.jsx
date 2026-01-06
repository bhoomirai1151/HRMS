import { useState } from 'react'
import EmployeeSidebar from '../components/EmployeeSidebar'
import EmployeeHeader from '../components/EmployeeHeader'

function EmployeeLeavesPage({ onNavigate, onLogout }) {
  const [leaveType, setLeaveType] = useState('')
  const [fromDate, setFromDate] = useState('Dec 12, 2024')
  const [toDate, setToDate] = useState('Dec 14, 2024')
  const [reason, setReason] = useState('')

  // Leave balance data
  const leaveBalances = [
    {
      id: 1,
      type: 'Annual Leave',
      available: '12',
      total: '20',
      borderColor: 'border-l-blue-500'
    },
    {
      id: 2,
      type: 'Sick Leave',
      available: '08',
      total: '10',
      borderColor: 'border-l-green-500'
    },
    {
      id: 3,
      type: 'Casual Leave',
      available: '03',
      total: '08',
      borderColor: 'border-l-amber-500'
    },
    {
      id: 4,
      type: 'Compensatory',
      available: '01',
      total: '',
      borderColor: 'border-l-purple-500'
    },
  ]

  // Leave history data
  const leaveHistory = [
    {
      id: 1,
      leaveType: 'Sick Leave',
      from: 'Nov 28, 2024',
      to: 'Nov 29, 2024',
      days: '2',
      reason: 'Viral fever',
      status: 'Approved'
    },
    {
      id: 2,
      leaveType: 'Annual Leave',
      from: 'Oct 15, 2024',
      to: 'Oct 20, 2024',
      days: '5',
      reason: 'Family vacation',
      status: 'Approved'
    },
    {
      id: 3,
      leaveType: 'Casual Leave',
      from: 'Sep 10, 2024',
      to: 'Sep 10, 2024',
      days: '1',
      reason: 'Personal work',
      status: 'Rejected'
    },
    {
      id: 4,
      leaveType: 'Sick Leave',
      from: 'Aug 05, 2024',
      to: 'Aug 05, 2024',
      days: '1',
      reason: 'Doctor appointment',
      status: 'Approved'
    },
    {
      id: 5,
      leaveType: 'Annual Leave',
      from: 'Jul 01, 2024',
      to: 'Jul 03, 2024',
      days: '3',
      reason: 'Personal trip',
      status: 'Approved'
    },
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Leave request submitted')
  }

  const getStatusStyle = (status) => {
    switch(status) {
      case 'Approved':
        return 'bg-green-50 text-green-700'
      case 'Rejected':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-neutral-100 text-neutral-600'
    }
  }

  return (
    <div className="flex h-screen bg-neutral-50">
      <EmployeeSidebar currentPage="leaves" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <EmployeeHeader pageTitle="My Leaves" />

        <main className="flex-1 overflow-y-auto p-8">
          
          {/* Leave Balance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {leaveBalances.map((leave) => (
              <div 
                key={leave.id}
                className={`bg-white rounded-xl border-l-4 ${leave.borderColor} shadow-sm p-6`}
              >
                <h3 className="text-sm font-medium text-neutral-500 mb-3">{leave.type}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-neutral-800">{leave.available}</span>
                  {leave.total && (
                    <span className="text-sm text-neutral-400 ml-1">
                      Available out of {leave.total}
                    </span>
                  )}
                  {!leave.total && (
                    <span className="text-sm text-neutral-400 ml-1">Available</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Apply for Leave Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
                <h2 className="text-lg font-semibold text-neutral-800 mb-6">Apply for Leave</h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Leave Type */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Leave Type
                    </label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value)}
                      className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-600 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    >
                      <option value="">Select type...</option>
                      <option value="annual">Annual Leave</option>
                      <option value="sick">Sick Leave</option>
                      <option value="casual">Casual Leave</option>
                      <option value="compensatory">Compensatory</option>
                    </select>
                  </div>

                  {/* Date Range */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        From Date
                      </label>
                      <input
                        type="text"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        To Date
                      </label>
                      <input
                        type="text"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    </div>
                  </div>

                  {/* Duration Display */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Duration
                    </label>
                    <div className="px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-600">
                      3 Days
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Reason
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Describe the reason for leave..."
                      rows="4"
                      className="w-full px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder-neutral-400 focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full bg-[#031e3e] hover:bg-[#031e3e]/90 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                  >
                    Submit Request
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Leave History */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-neutral-800">Leave History</h2>
                <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                  <svg className="w-5 h-5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="4" y1="6" x2="20" y2="6"/>
                    <line x1="4" y1="12" x2="20" y2="12"/>
                    <line x1="4" y1="18" x2="14" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-neutral-50 border-b border-neutral-100">
                      <tr>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Leave Type</th>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">From</th>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">To</th>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Days</th>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Reason</th>
                        <th className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaveHistory.map((leave) => (
                        <tr key={leave.id} className="border-b border-neutral-50 hover:bg-neutral-25 transition-colors">
                          <td className="py-4 px-6 text-sm text-neutral-800">{leave.leaveType}</td>
                          <td className="py-4 px-6 text-sm text-neutral-600">{leave.from}</td>
                          <td className="py-4 px-6 text-sm text-neutral-600">{leave.to}</td>
                          <td className="py-4 px-6 text-sm text-neutral-600">{leave.days}</td>
                          <td className="py-4 px-6 text-sm text-neutral-600">{leave.reason}</td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(leave.status)}`}>
                              {leave.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default EmployeeLeavesPage