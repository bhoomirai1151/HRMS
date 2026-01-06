import { useState } from 'react'
import EmployeeSidebar from '../components/EmployeeSidebar'

function EmployeeDocumentsPage({ onNavigate, onLogout }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')

  // Sample documents data
  const documents = [
    {
      id: 1,
      name: 'Offer_Letter_Signed.pdf',
      category: 'Onboarding',
      dateAdded: 'Jan 15, 2024',
      size: '2.4 MB',
      uploadedBy: 'HR',
      type: 'pdf'
    },
    {
      id: 2,
      name: 'Payslip_Nov_2024.docx',
      category: 'Payroll',
      dateAdded: 'Nov 30, 2024',
      size: '128 KB',
      uploadedBy: 'Generated automatically',
      type: 'docx'
    },
    {
      id: 3,
      name: 'Payslip_Oct_2024.docx',
      category: 'Payroll',
      dateAdded: 'Oct 31, 2024',
      size: '125 KB',
      uploadedBy: 'Generated automatically',
      type: 'docx'
    },
    {
      id: 4,
      name: 'Employee_Handbook_v2.pdf',
      category: 'Policy',
      dateAdded: 'Mar 10, 2024',
      size: '5.1 MB',
      uploadedBy: 'Company Policy',
      type: 'pdf'
    },
    {
      id: 5,
      name: 'Profile_Photo_HighRes.jpg',
      category: 'Personal',
      dateAdded: 'Feb 22, 2024',
      size: '3.2 MB',
      uploadedBy: 'Personal',
      type: 'jpg'
    },
    {
      id: 6,
      name: 'Tax_Declaration_Form_2024.pdf',
      category: 'Tax',
      dateAdded: 'Apr 05, 2024',
      size: '450 KB',
      uploadedBy: 'Finance',
      type: 'pdf'
    }
  ]

  // Get unique categories for filter
  const categories = ['all', ...new Set(documents.map(doc => doc.category))]

  // Filter documents based on search and filter type
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterType === 'all' || doc.category === filterType
    return matchesSearch && matchesFilter
  })

  // Function to get file icon color
  const getFileIconColor = (type) => {
    switch(type) {
      case 'pdf':
        return 'text-red-500 bg-red-50'
      case 'docx':
        return 'text-blue-500 bg-blue-50'
      case 'jpg':
        return 'text-green-500 bg-green-50'
      default:
        return 'text-gray-500 bg-gray-50'
    }
  }

  // Function to get category badge color
  const getCategoryColor = (category) => {
    const colors = {
      'Onboarding': 'bg-green-100 text-green-700',
      'Payroll': 'bg-blue-100 text-blue-700',
      'Policy': 'bg-purple-100 text-purple-700',
      'Personal': 'bg-pink-100 text-pink-700',
      'Tax': 'bg-orange-100 text-orange-700'
    }
    return colors[category] || 'bg-gray-100 text-gray-700'
  }

  // Function to render file icon
  const renderFileIcon = (type) => {
    const baseClass = "w-10 h-10 rounded-lg flex items-center justify-center"
    const colorClass = getFileIconColor(type)

    return (
      <div className={`${baseClass} ${colorClass}`}>
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar Component */}
      <EmployeeSidebar 
        currentPage="documents" 
        onNavigate={onNavigate} 
        onLogout={onLogout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-neutral-100 px-8 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-neutral-800">My Documents</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-neutral-600">Sarah Jenning</span>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-medium">
                  SJ
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm text-neutral-500 mt-1">Product Designer</p>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Search and Filter Bar */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 mb-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 relative">
                <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="px-6 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 font-medium">
                + Upload File
              </button>
            </div>
          </div>

          {/* Documents Section */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
            {/* Section Header */}
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-800">All Documents</h2>
              <div className="relative">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none pr-10 text-sm cursor-pointer"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'Filter by Type' : category}
                    </option>
                  ))}
                </select>
                <svg className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Document Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Date Added</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-neutral-50 transition-colors duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {renderFileIcon(doc.type)}
                          <div>
                            <div className="text-sm font-medium text-neutral-800">{doc.name}</div>
                            <div className="text-xs text-neutral-500">{doc.uploadedBy}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(doc.category)}`}>
                          {doc.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{doc.dateAdded}</td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{doc.size}</td>
                      <td className="px-6 py-4">
                        <button className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors duration-200 text-sm font-medium">
                          Download
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/>
                            <line x1="12" y1="15" x2="12" y2="3"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* No Results */}
            {filteredDocuments.length === 0 && (
              <div className="px-6 py-12 text-center">
                <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                <p className="text-neutral-500">No documents found</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default EmployeeDocumentsPage