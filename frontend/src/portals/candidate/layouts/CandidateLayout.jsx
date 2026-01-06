import { Outlet } from 'react-router-dom'

function CandidateLayout() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Add candidate-specific header/nav here if needed */}
      <Outlet />
    </div>
  )
}

export default CandidateLayout
