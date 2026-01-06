import { useState, useEffect } from 'react'
import { getSession, clearSession } from './utils/auth'
import LoginPage from './pages/LoginPage'

// HR Portal pages
import HRDashboardPage from './portals/hr/pages/HRDashboardPage'
import HREmployeesPage from './portals/hr/pages/HREmployeesPage'
import HREmployeeProfilePage from './portals/hr/pages/HREmployeeProfilePage'
import HRAttendancePage from './portals/hr/pages/HRAttendancePage'
import HRLeaveManagementPage from './portals/hr/pages/HRLeaveManagementPage'

// Employee Portal pages
import EmployeeLoginPage from './portals/employee/pages/EmployeeLoginPage'
import EmployeeDashboardPage from './portals/employee/pages/EmployeeDashboardPage'
import EmployeeDocumentsPage from './portals/employee/pages/EmployeeDocumentsPage'

// Candidate Portal pages
import CandidateLoginPage from './portals/candidate/pages/CandidateLoginPage'
import CandidateDashboardPage from './portals/candidate/pages/CandidateDashboardPage'
import CandidateJobsPage from './portals/candidate/pages/CandidateJobsPage'
import CandidateJobDetailsPage from './portals/candidate/pages/CandidateJobDetailsPage'
import CandidateApplicationPage from './portals/candidate/pages/CandidateApplicationPage'

function App() {
  // State to track if user is logged in
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  
  // State to track which portal user is in
  const [currentPortal, setCurrentPortal] = useState(null)
  
  // State to track which page to show
  const [currentPage, setCurrentPage] = useState('dashboard')
  
  // State to track selected employee ID
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null)
  
  // State to track selected job ID and title for candidate portal
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [selectedJobTitle, setSelectedJobTitle] = useState(null)

  // Check if user has existing session on mount
  useEffect(() => {
    const session = getSession()
    if (session) {
      setIsLoggedIn(true)
      setCurrentPortal(session.portal)
      // For candidate portal, show jobs page
      if (session.portal === 'candidate') {
        setCurrentPage('jobs')
      } else {
        setCurrentPage('dashboard')
      }
    }
  }, [])

  // Function to handle successful login
  const handleLogin = (portal) => {
    setIsLoggedIn(true)
    setCurrentPortal(portal)
    // For candidate portal, show jobs page instead of dashboard
    if (portal === 'candidate') {
      setCurrentPage('jobs')
    } else {
      setCurrentPage('dashboard')
    }
  }

  // Function to handle logout
  const handleLogout = () => {
    clearSession()           // Clears the session from localStorage
    setIsLoggedIn(false)     // Updates state to logged out
    setCurrentPortal(null)   // Clears which portal they were in
    setCurrentPage('dashboard')
    setSelectedEmployeeId(null)
    setSelectedJobId(null)
    setSelectedJobTitle(null)
  }

  // Function to handle navigation between pages
  const handleNavigate = (page, id = null) => {
    setCurrentPage(page)
    
    // Handle different types of IDs
    if (page === 'employee-profile') {
      setSelectedEmployeeId(id)
    } else if (page === 'job-details') {
      setSelectedJobId(id)
      // In a real app, you'd fetch the job title based on ID
      setSelectedJobTitle('Senior Product Designer')
    } else if (page === 'apply') {
      setSelectedJobId(id)
      // Keep the job title from previous page
    }
  }

  // Function to render the correct page based on currentPortal and currentPage
  const renderPage = () => {
    // HR PORTAL
    if (currentPortal === 'hr') {
      switch(currentPage) {
        case 'dashboard':
          return <HRDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'employees':
          return <HREmployeesPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'employee-profile':
          return <HREmployeeProfilePage onNavigate={handleNavigate} employeeId={selectedEmployeeId} onLogout={handleLogout} />
        case 'attendance':
          return <HRAttendancePage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'leave':
          return <HRLeaveManagementPage onNavigate={handleNavigate} onLogout={handleLogout} />
        default:
          return <HRDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
      }
    }

    // EMPLOYEE PORTAL
    if (currentPortal === 'employee') {
      switch(currentPage) {
        case 'dashboard':
          return <EmployeeDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'profile':
          return <EmployeeDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'leaves':
          return <EmployeeDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'attendance':
          return <EmployeeDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'documents':
          return <EmployeeDocumentsPage onNavigate={handleNavigate} onLogout={handleLogout} />
        default:
          return <EmployeeDashboardPage onNavigate={handleNavigate} onLogout={handleLogout} />
      }
    }

    // CANDIDATE PORTAL
    if (currentPortal === 'candidate') {
      switch(currentPage) {
        case 'jobs':
          return <CandidateJobsPage onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'job-details':
          return <CandidateJobDetailsPage jobId={selectedJobId} onNavigate={handleNavigate} onLogout={handleLogout} />
        case 'apply':
          return <CandidateApplicationPage jobTitle={selectedJobTitle} onNavigate={handleNavigate} onLogout={handleLogout} />
        default:
          return <CandidateJobsPage onNavigate={handleNavigate} onLogout={handleLogout} />
      }
    }

    return <LoginPage onLogin={handleLogin} />
  }

  // Function to show appropriate login page for employee/candidate
  const renderLoginPage = () => {
    if (isLoggedIn) {
      return renderPage()
    }

    // Show default login page first
    return <LoginPage onLogin={handleLogin} />
  }

  return (
    <div className="App">
      {renderLoginPage()}
    </div>
  )
}

export default App