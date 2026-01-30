import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './shared/components/ProtectedRoute'

// Login Pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import EmployeeLoginPage from './portals/employee/pages/EmployeeLoginPage'
import CandidateLoginPage from './portals/candidate/pages/CandidateLoginPage'

// Portal Routes
import HRRoutes from './portals/hr/routes/HRRoutes'
import EmployeeRoutes from './portals/employee/routes/EmployeeRoutes'
import CandidateRoutes from './portals/candidate/routes/CandidateRoutes'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* HR Portal - Login page is within HR routes */}
        <Route 
          path="/hr/*" 
          element={
            <ProtectedRoute requiredPortal="hr">
              <HRRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Employee Portal */}
        <Route path="/employee/login" element={<EmployeeLoginPage />} />
        <Route 
          path="/employee/*" 
          element={
            <ProtectedRoute requiredPortal="employee">
              <EmployeeRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Candidate Portal */}
        <Route path="/candidate/login" element={<CandidateLoginPage />} />
        <Route 
          path="/candidate/*" 
          element={
            <ProtectedRoute requiredPortal="candidate">
              <CandidateRoutes />
            </ProtectedRoute>
          } 
        />

        {/* 404 Not Found */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
