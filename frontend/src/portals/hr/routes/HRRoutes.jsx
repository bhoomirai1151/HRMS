import { Routes, Route, Navigate } from 'react-router-dom'
import HRLayout from '../layouts/HRLayout'
import HRDashboardPage from '../pages/HRDashboardPage'
import HREmployeesPage from '../pages/HREmployeesPage'
import HREmployeeProfilePage from '../pages/HREmployeeProfilePage'
import HRCandidatesPage from '../pages/HRCandidatesPage'
import HROnboardingPage from '../pages/HROnboardingPage'
import HRCandidateOnboardingPage from '../pages/HRCandidateOnboardingPage'
import HRPreJoiningPage from '../pages/HRPreJoiningPage'
import HRJoiningDayPage from '../pages/HRJoiningDayPage'
import HRProbationTrackingPage from '../pages/HRProbationTrackingPage'
import HRAttendancePage from '../pages/HRAttendancePage'
import HRLeaveManagementPage from '../pages/HRLeaveManagementPage'
import HRPayrollPage from '../pages/HRPayrollPage'
import HRSalaryStructurePage from '../pages/HRSalaryStructurePage'
import HRPayslipsPage from '../pages/HRPayslipsPage'
import HRJobPostingsPage from '../pages/HRJobPostingsPage'
import HRApplicationsPage from '../pages/HRApplicationsPage'
import HRPerformancePage from '../pages/HRPerformancePage'
import HROffboardingPage from '../pages/HROffboardingPage'
import HRResignationPage from '../pages/HRResignationPage'
import HRFinalSettlementPage from '../pages/HRFinalSettlementPage'
import HRExperienceLetterPage from '../pages/HRExperienceLetterPage'
import HRProfilePage from '../pages/HRProfilePage'
import HRSettingsPage from '../pages/HRSettingsPage'

function HRRoutes() {
  return (
    <Routes>
      <Route element={<HRLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<HRDashboardPage />} />
        <Route path="employees" element={<HREmployeesPage />} />
        <Route path="employees/:id" element={<HREmployeeProfilePage />} />
        <Route path="candidates" element={<HRCandidatesPage />} />
        <Route path="candidates/:id" element={<HREmployeeProfilePage />} />
        <Route path="candidates/onboarding" element={<HRCandidateOnboardingPage />} />
        <Route path="onboarding" element={<HROnboardingPage />} />
        <Route path="onboarding/pre-joining" element={<HRPreJoiningPage />} />
        <Route path="onboarding/joining-day" element={<HRJoiningDayPage />} />
        <Route path="onboarding/probation" element={<HRProbationTrackingPage />} />
        <Route path="attendance" element={<HRAttendancePage />} />
        <Route path="leave-management" element={<HRLeaveManagementPage />} />
        <Route path="payroll" element={<HRPayrollPage />} />
        <Route path="salary-structure" element={<HRSalaryStructurePage />} />
        <Route path="payslips" element={<HRPayslipsPage />} />
        <Route path="performance" element={<HRPerformancePage />} />
        <Route path="job-postings" element={<HRJobPostingsPage />} />
        <Route path="applications" element={<HRApplicationsPage />} />
        <Route path="offboarding" element={<HROffboardingPage />} />
        <Route path="resignation" element={<HRResignationPage />} />
        <Route path="settlement" element={<HRFinalSettlementPage />} />
        <Route path="experience-letter" element={<HRExperienceLetterPage />} />
        <Route path="profile" element={<HRProfilePage />} />
        <Route path="settings" element={<HRSettingsPage />} />
      </Route>
    </Routes>
  )
}

export default HRRoutes
