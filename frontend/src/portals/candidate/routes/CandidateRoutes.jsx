import { Routes, Route, Navigate } from 'react-router-dom'
import CandidateLayout from '../layouts/CandidateLayout'
import CandidateDashboardPage from '../pages/CandidateDashboardPage'
import CandidateJobsPage from '../pages/CandidateJobsPage'
import CandidateJobDetailsPage from '../pages/CandidateJobDetailsPage'
import CandidateApplicationPage from '../pages/CandidateApplicationPage'
import CandidateProfilePage from '../pages/CandidateProfilePage'
import CandidateApplicationsPage from '../pages/CandidateApplicationsPage'

function CandidateRoutes() {
  return (
    <Routes>
      <Route element={<CandidateLayout />}>
        <Route index element={<Navigate to="jobs" replace />} />
        <Route path="dashboard" element={<CandidateDashboardPage />} />
        <Route path="jobs" element={<CandidateJobsPage />} />
        <Route path="jobs/:id" element={<CandidateJobDetailsPage />} />
        <Route path="apply/:id" element={<CandidateApplicationPage />} />
        <Route path="profile" element={<CandidateProfilePage />} />
        <Route path="applications" element={<CandidateApplicationsPage />} />
      </Route>
    </Routes>
  )
}

export default CandidateRoutes
