import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function CandidateDashboardPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  return (
    <div className="min-h-screen bg-neutral-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-800">Candidate Dashboard</h1>
            <p className="text-neutral-600 mt-1">Track your job applications and interviews</p>
          </div>
          <button onClick={() => {
            logout()
            navigate('/candidate/login')
          }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 border border-neutral-200">
            <h2 className="text-neutral-600 text-sm font-medium mb-2">Active Applications</h2>
            <p className="text-2xl font-bold text-neutral-800">3</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-neutral-200">
            <h2 className="text-neutral-600 text-sm font-medium mb-2">Interviews</h2>
            <p className="text-2xl font-bold text-neutral-800">1</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-neutral-200">
            <h2 className="text-neutral-600 text-sm font-medium mb-2">Status</h2>
            <p className="text-2xl font-bold text-yellow-600">In Progress</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg p-6 border border-neutral-200 shadow-sm">
            <h2 className="text-lg font-bold text-neutral-800 mb-4">Your Applications</h2>
            <div className="space-y-3">
              <div className="p-4 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/candidate/jobs/1')}>
                <h3 className="font-semibold text-neutral-800">Senior Developer</h3>
                <p className="text-sm text-neutral-600 mt-1">Applied on Jan 10, 2025</p>
                <p className="text-sm mt-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded w-fit">Interview Scheduled</p>
              </div>
              <div className="p-4 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/candidate/jobs/2')}>
                <h3 className="font-semibold text-neutral-800">Full Stack Engineer</h3>
                <p className="text-sm text-neutral-600 mt-1">Applied on Jan 5, 2025</p>
                <p className="text-sm mt-2 px-2 py-1 bg-blue-100 text-blue-800 rounded w-fit">Under Review</p>
              </div>
              <div className="p-4 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/candidate/jobs/3')}>
                <h3 className="font-semibold text-neutral-800">Frontend Developer</h3>
                <p className="text-sm text-neutral-600 mt-1">Applied on Dec 28, 2024</p>
                <p className="text-sm mt-2 px-2 py-1 bg-blue-100 text-blue-800 rounded w-fit">Under Review</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-neutral-200">
            <h2 className="text-lg font-bold text-neutral-800 mb-4">Upcoming Interviews</h2>
            <div className="space-y-3">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-semibold text-neutral-800">Senior Developer</h3>
                <p className="text-sm text-neutral-600 mt-2">📅 Jan 15, 2025</p>
                <p className="text-sm text-neutral-600">⏰ 10:00 AM</p>
                <button className="mt-3 w-full px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 transition-colors">
                  Join Interview
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <button onClick={() => navigate('/candidate/jobs')} className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors">
            Browse More Jobs
          </button>
        </div>
      </div>
    </div>
  )
}

export default CandidateDashboardPage
