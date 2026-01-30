import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { hrService } from '../../../services/hrService'

function HREmployeeProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('personal')
  const [candidateData, setCandidateData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchCandidateData()
  }, [id])

  const fetchCandidateData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await hrService.getCandidateProfile(id)
      if (response && response.data) {
        setCandidateData(response.data)
      } else {
        setError('Failed to fetch candidate data')
      }
    } catch (err) {
      setError(err.message || 'Error fetching candidate profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#000116]"></div>
        </div>
      </div>
    )
  }

  if (error || !candidateData) {
    return (
      <div className="p-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-6 text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12"/>
            <polyline points="12 19 5 12 12 5"/>
          </svg>
          Back
        </button>
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          {error || 'Candidate profile not found'}
        </div>
      </div>
    )
  }

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'C'
  }

  return (
    <div className="p-8">
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12"/>
          <polyline points="12 19 5 12 12 5"/>
        </svg>
        Back
      </button>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm">
        {/* Header Section with gradient */}
        <div className="h-32 bg-gradient-to-r from-blue-500/10 to-blue-500/5"></div>

        {/* Profile Info Section */}
        <div className="px-8 pb-8">
          {/* Avatar and Basic Info */}
          <div className="flex items-end gap-6 -mt-16 mb-6">
            {/* Avatar */}
            <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-400 rounded-xl flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-sm">
              {getInitials(candidateData.full_name)}
            </div>

            {/* Basic Info */}
            <div className="pb-2">
              <h1 className="text-3xl font-bold text-neutral-800">{candidateData.full_name}</h1>
              <p className="text-neutral-600 text-lg">{candidateData.position || 'Candidate'}</p>
              <p className="text-neutral-400 text-sm">{candidateData.phone || 'N/A'}</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-8 border-b border-neutral-200 mb-6">
            <button
              onClick={() => setActiveTab('personal')}
              className={`py-3 font-medium transition-colors ${
                activeTab === 'personal'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
            >
              Personal Info
            </button>
            <button
              onClick={() => setActiveTab('application')}
              className={`py-3 font-medium transition-colors ${
                activeTab === 'application'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
            >
              Application Info
            </button>
          </div>

          {/* Personal Info Tab */}
          {activeTab === 'personal' && (
            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-sm font-medium text-neutral-600">Full Name</label>
                <p className="text-neutral-800 mt-1">{candidateData.full_name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Email</label>
                <p className="text-neutral-800 mt-1">{candidateData.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Phone</label>
                <p className="text-neutral-800 mt-1">{candidateData.phone || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Experience</label>
                <p className="text-neutral-800 mt-1">{candidateData.experience ? `${candidateData.experience} years` : 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Skills</label>
                <p className="text-neutral-800 mt-1">{candidateData.skills || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Current Company</label>
                <p className="text-neutral-800 mt-1">{candidateData.current_company || 'N/A'}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-neutral-600">Cover Letter</label>
                <p className="text-neutral-800 mt-1">{candidateData.cover_letter || 'No cover letter provided'}</p>
              </div>
            </div>
          )}

          {/* Application Info Tab */}
          {activeTab === 'application' && (
            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-sm font-medium text-neutral-600">Candidate ID</label>
                <p className="text-neutral-800 mt-1 font-mono">{candidateData._id || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Applications</label>
                <p className="text-neutral-800 mt-1">{candidateData.application_count || 0}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Registered On</label>
                <p className="text-neutral-800 mt-1">
                  {candidateData.created_at ? new Date(candidateData.created_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Status</label>
                <p className="text-neutral-800 mt-1">{candidateData.status || 'Active'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default HREmployeeProfilePage
