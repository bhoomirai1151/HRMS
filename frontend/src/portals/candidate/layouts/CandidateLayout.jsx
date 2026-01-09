import { Outlet, useNavigate } from 'react-router-dom'
import CandidateSidebar from '../components/CandidateSidebar'
import CandidateHeader from '../components/CandidateHeader'

function CandidateLayout() {
  const navigate = useNavigate()

  const handleNavigate = (page, id = null) => {
    if (id) {
      navigate(`/candidate/${page}/${id}`)
    } else {
      navigate(`/candidate/${page}`)
    }
  }

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      <CandidateSidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <CandidateHeader />
        
        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet context={{ onNavigate: handleNavigate }} />
        </main>
      </div>
    </div>
  )
}

export default CandidateLayout
