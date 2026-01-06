import { useState } from 'react'
import HRSidebar from '../../../components/HRSidebar'
import LeaveRequestsTable from '../../../components/LeaveRequestsTable'

function HRLeaveManagementPage({ onNavigate, onLogout }) {
  const [showApplyModal, setShowApplyModal] = useState(false)

  return (
    <div className="flex h-screen bg-neutral-50">
      <HRSidebar currentPage="leave" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with user info */}
        <header className="bg-white border-b border-neutral-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-neutral-800">Leave Management</h1>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-neutral-800">Sarah Jenning</p>
                <p className="text-xs text-neutral-500">HR Manager</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-sm font-medium text-orange-600">SJ</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {/* Leave Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Casual Leave */}
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Casual Leave</p>
                  <p className="text-3xl font-semibold text-neutral-800">12</p>
                  <p className="text-xs text-neutral-400 mt-1">Days Available</p>
                </div>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Sick Leave */}
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Sick Leave</p>
                  <p className="text-3xl font-semibold text-neutral-800">05</p>
                  <p className="text-xs text-neutral-400 mt-1">Days Available</p>
                </div>
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Earned Leave */}
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Earned Leave</p>
                  <p className="text-3xl font-semibold text-neutral-800">18</p>
                  <p className="text-xs text-neutral-400 mt-1">Days Available</p>
                </div>
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Pending Approval */}
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Pending Approval</p>
                  <p className="text-3xl font-semibold text-neutral-800">04</p>
                  <p className="text-xs text-neutral-400 mt-1">Requests</p>
                </div>
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Leave Requests Section */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
            {/* Section Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-200">
              <h2 className="text-lg font-semibold text-neutral-800">Leave Requests</h2>
              <button 
                onClick={() => setShowApplyModal(true)}
                className="px-4 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Apply Leave
              </button>
            </div>

            {/* Table */}
            <LeaveRequestsTable />
          </div>
        </main>
      </div>
    </div>
  )
}

export default HRLeaveManagementPage
