import { useState } from 'react'
import HRSidebar from '../../../components/HRSidebar'
import Header from '../../../components/Header'
import EmployeeTable from '../../../pages/EmployeeTable'

function HREmployeesPage({ onNavigate, onLogout }) {
  // State for search input
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <HRSidebar currentPage="employees" onNavigate={onNavigate} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header pageTitle="Employees" />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Search Bar and Add Button */}
          <div className="flex items-center justify-between mb-6">
            {/* Search Input */}
            <div className="relative w-96">
              {/* Search Icon */}
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg 
                  className="w-5 h-5 text-neutral-400" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
              </div>
              
              {/* Search Input Field */}
              <input
                type="text"
                placeholder="Search employees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-lg
                           text-sm text-neutral-800 placeholder-neutral-400
                           focus:border-primary focus:ring-1 focus:ring-primary
                           transition-colors duration-200"
              />
            </div>
            
            {/* Add Employee Button */}
            <button className="flex items-center gap-2 px-4 py-2.5 bg-[#031e3e] text-white rounded-lg font-medium hover:bg-[#031e3e]/90 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Employee
            </button>
          </div>
          
          {/* Employee Table */}
          <EmployeeTable searchQuery={searchQuery} onNavigate={onNavigate} />
        </main>
      </div>
    </div>
  )
}

export default HREmployeesPage
