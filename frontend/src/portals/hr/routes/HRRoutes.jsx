import { Routes, Route, Navigate } from 'react-router-dom'
import HRLayout from '../layouts/HRLayout'
import HRDashboardPage from '../pages/HRDashboardPage'
import HREmployeesPage from '../pages/HREmployeesPage'
import HREmployeeProfilePage from '../pages/HREmployeeProfilePage'
import HRAttendancePage from '../pages/HRAttendancePage'
import HRLeaveManagementPage from '../pages/HRLeaveManagementPage'

function HRRoutes() {
  return (
    <Routes>
      <Route element={<HRLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<HRDashboardPage />} />
        <Route path="employees" element={<HREmployeesPage />} />
        <Route path="employees/:id" element={<HREmployeeProfilePage />} />
        <Route path="attendance" element={<HRAttendancePage />} />
        <Route path="leave-management" element={<HRLeaveManagementPage />} />
      </Route>
    </Routes>
  )
}

export default HRRoutes
