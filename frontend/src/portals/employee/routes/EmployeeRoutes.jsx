import { Routes, Route, Navigate } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import EmployeeDashboardPage from '../pages/EmployeeDashboardPage'
import EmployeeProfilePage from '../pages/EmployeeProfilePage'
import EmployeeOnboardingPage from '../pages/EmployeeOnboardingPage'
import EmployeeLeavesPage from '../pages/EmployeeLeavesPage'
import EmployeeAttendancePage from '../pages/EmployeeAttendancePage'
import EmployeeDocumentsPage from '../pages/EmployeeDocumentsPage'
import EmployeeNotificationsPage from '../pages/EmployeeNotificationsPage'

function EmployeeRoutes() {
  return (
    <Routes>
      <Route element={<EmployeeLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboardPage />} />
        <Route path="profile" element={<EmployeeProfilePage />} />
        <Route path="onboarding" element={<EmployeeOnboardingPage />} />
        <Route path="leaves" element={<EmployeeLeavesPage />} />
        <Route path="attendance" element={<EmployeeAttendancePage />} />
        <Route path="documents" element={<EmployeeDocumentsPage />} />
        <Route path="notifications" element={<EmployeeNotificationsPage />} />
      </Route>
    </Routes>
  )
}

export default EmployeeRoutes
