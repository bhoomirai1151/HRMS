import { useState } from 'react'
import HRSidebar from '../../../components/HRSidebar'
import Header from '../../../components/Header'

function HREmployeeProfilePage({ onNavigate, employeeId, onLogout }) {
  // State for active tab
  const [activeTab, setActiveTab] = useState('personal')

  // Sample employee data (in real app, this would come from API based on employeeId)
  const employeeData = {
    1: {
      name: 'Michael Chen',
      fullName: 'Michael James Chen',
      role: 'Senior Developer',
      location: 'San Francisco, CA',
      department: 'Engineering Dept',
      avatar: 'MC',
      avatarColor: 'bg-blue-500',
      dateOfBirth: 'Aug 14, 1988',
      phone: '+1 (555) 123-4567',
      email: 'michael.c@lumina.co',
      address: '452 Park Avenue South, Apt 4B, New York, NY 10016',
      maritalStatus: 'Married',
      nationality: 'American',
      employeeId: 'EMP-2021-042',
      dateOfJoining: 'March 12, 2021',
      employmentType: 'Full-Time Permanent',
      documents: [
        { name: 'Employment_Contract.pdf', size: '2.4 MB' },
        { name: 'NDA_Signed.pdf', size: '1.1 MB' }
      ]
    },
    2: {
      name: 'Emily Davis',
      fullName: 'Emily Rose Davis',
      role: 'Product Designer',
      location: 'Los Angeles, CA',
      department: 'Design Dept',
      avatar: 'ED',
      avatarColor: 'bg-purple-500',
      dateOfBirth: 'Feb 22, 1992',
      phone: '+1 (555) 234-5678',
      email: 'emily.d@lumina.co',
      address: '789 Design Street, Suite 200, Los Angeles, CA 90001',
      maritalStatus: 'Single',
      nationality: 'American',
      employeeId: 'EMP-2020-128',
      dateOfJoining: 'January 15, 2020',
      employmentType: 'Full-Time Permanent',
      documents: [
        { name: 'Onboarding_Form.pdf', size: '1.8 MB' },
        { name: 'Background_Check.pdf', size: '3.2 MB' }
      ]
    }
  }

  const employee = employeeData[employeeId] || employeeData[1]

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <HRSidebar currentPage="employees" onNavigate={onNavigate} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header pageTitle="Employee Profile" />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          
          {/* Back Button */}
          <button 
            onClick={() => onNavigate('employees')}
            className="flex items-center gap-2 mb-6 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
            Back to Employees
          </button>

          {/* Profile Card */}
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm mb-6">
            {/* Header Section with gradient */}
            <div className="h-32 bg-gradient-to-r from-primary/10 to-primary/5"></div>

            {/* Profile Info Section */}
            <div className="px-8 pb-8">
              {/* Avatar and Basic Info */}
              <div className="flex items-end gap-6 -mt-16 mb-6">
                {/* Avatar */}
                <div className={`w-32 h-32 ${employee.avatarColor} rounded-xl flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-sm`}>
                  {employee.avatar}
                </div>

                {/* Basic Info */}
                <div className="pb-2">
                  <h1 className="text-3xl font-bold text-neutral-800">{employee.fullName}</h1>
                  <p className="text-neutral-600 text-lg">{employee.role}</p>
                  <p className="text-neutral-400 text-sm">{employee.department} • {employee.location}</p>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex gap-8 border-b border-neutral-200 mb-6">
                <button
                  onClick={() => setActiveTab('personal')}
                  className={`py-3 font-medium transition-colors ${
                    activeTab === 'personal'
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-neutral-600 hover:text-neutral-800'
                  }`}
                >
                  Personal Info
                </button>
                <button
                  onClick={() => setActiveTab('employment')}
                  className={`py-3 font-medium transition-colors ${
                    activeTab === 'employment'
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-neutral-600 hover:text-neutral-800'
                  }`}
                >
                  Employment Details
                </button>
                <button
                  onClick={() => setActiveTab('documents')}
                  className={`py-3 font-medium transition-colors ${
                    activeTab === 'documents'
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-neutral-600 hover:text-neutral-800'
                  }`}
                >
                  Documents
                </button>
              </div>

              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Full Name</label>
                    <p className="text-neutral-800 mt-1">{employee.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Date of Birth</label>
                    <p className="text-neutral-800 mt-1">{employee.dateOfBirth}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Phone</label>
                    <p className="text-neutral-800 mt-1">{employee.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Email</label>
                    <p className="text-neutral-800 mt-1">{employee.email}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-neutral-600">Address</label>
                    <p className="text-neutral-800 mt-1">{employee.address}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Marital Status</label>
                    <p className="text-neutral-800 mt-1">{employee.maritalStatus}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Nationality</label>
                    <p className="text-neutral-800 mt-1">{employee.nationality}</p>
                  </div>
                </div>
              )}

              {/* Employment Details Tab */}
              {activeTab === 'employment' && (
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Employee ID</label>
                    <p className="text-neutral-800 mt-1 font-mono">{employee.employeeId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Role</label>
                    <p className="text-neutral-800 mt-1">{employee.role}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Department</label>
                    <p className="text-neutral-800 mt-1">{employee.department}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-600">Employment Type</label>
                    <p className="text-neutral-800 mt-1">{employee.employmentType}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-neutral-600">Date of Joining</label>
                    <p className="text-neutral-800 mt-1">{employee.dateOfJoining}</p>
                  </div>
                </div>
              )}

              {/* Documents Tab */}
              {activeTab === 'documents' && (
                <div>
                  <div className="space-y-3">
                    {employee.documents.map((doc, index) => (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <svg className="w-5 h-5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                            <polyline points="13 2 13 9 20 9"/>
                          </svg>
                          <div>
                            <p className="font-medium text-neutral-800">{doc.name}</p>
                            <p className="text-sm text-neutral-400">{doc.size}</p>
                          </div>
                        </div>
                        <button className="p-2 hover:bg-neutral-200 rounded-lg transition-colors">
                          <svg className="w-5 h-5 text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/>
                            <line x1="12" y1="15" x2="12" y2="3"/>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default HREmployeeProfilePage
