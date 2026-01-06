import { useState } from 'react'
import HRSidebar from '../../../components/HRSidebar'
import Header from '../../../components/Header'
import AttendanceTable from '../../../components/AttendanceTable'

function HRAttendancePage({ onNavigate, onLogout }) {
  // State for date picker and search
  const [selectedDate, setSelectedDate] = useState('Oct 24, 2023')
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <HRSidebar currentPage="attendance" onNavigate={onNavigate} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header pageTitle="Attendance Management" />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          
          {/* Controls Bar */}
          <div className="flex items-center justify-between mb-6">
            {/* Left: Date Picker and Search */}
            <div className="flex items-center gap-4">
              {/* Date Picker */}
              <div className="relative">
                <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-700 hover:bg-neutral-50 transition-colors">
                  {/* Calendar Icon */}
                  <svg 
                    className="w-4 h-4 text-neutral-500" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <span>{selectedDate}</span>
                  {/* Dropdown Arrow */}
                  <svg 
                    className="w-4 h-4 text-neutral-400" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
              </div>

              {/* Search Input */}
              <div className="relative w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg 
                    className="w-4 h-4 text-neutral-400" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder-neutral-400 focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200"
                />
              </div>
            </div>
            
            {/* Right: Export Button */}
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-700 hover:bg-neutral-50 transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export
            </button>
          </div>

          {/* Attendance Table */}
          <AttendanceTable searchQuery={searchQuery} />
        </main>
      </div>
    </div>
  )
}

export default HRAttendancePage
