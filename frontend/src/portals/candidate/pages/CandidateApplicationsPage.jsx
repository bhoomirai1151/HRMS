import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'
import { candidateService } from '../../../services/candidateService'

function CandidateApplicationsPage() {
  const { onNavigate } = useOutletContext()
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all') // all, pending, reviewing, shortlisted, interview, offered, rejected

  useEffect(() => {
    fetchApplications()
  }, [user])

  useEffect(() => {
    // Auto-refresh applications every 30 seconds to show status changes
    const interval = setInterval(() => {
      if (!isLoading) {
        fetchApplications()
      }
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [isLoading])

  const fetchApplications = async () => {
    if (!user?._id) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const response = await candidateService.getApplications(user._id)
      
      if (response.success) {
        setApplications(response.data.applications || [])
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error)
      setError(error.message || 'Failed to load applications')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-gray-100 text-gray-800 border-gray-300',
      'reviewing': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'shortlisted': 'bg-blue-100 text-blue-800 border-blue-300',
      'interview': 'bg-indigo-100 text-indigo-800 border-indigo-300',
      'offered': 'bg-green-100 text-green-800 border-green-300',
      'rejected': 'bg-red-100 text-red-800 border-red-300',
      'withdrawn': 'bg-gray-100 text-gray-800 border-gray-300'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status) => {
    const icons = {
      'pending': '⏳',
      'reviewing': '📋',
      'shortlisted': '⭐',
      'interview': '🎯',
      'offered': '🎉',
      'rejected': '❌',
      'withdrawn': '↩️'
    }
    return icons[status] || '📄'
  }

  const getStatusStep = (status) => {
    const steps = {
      'pending': 1,
      'reviewing': 2,
      'shortlisted': 3,
      'interview': 4,
      'offered': 5,
      'rejected': 0,
      'withdrawn': 0
    }
    return steps[status] || 1
  }

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true
    return app.status === filter
  })

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    reviewing: applications.filter(a => a.status === 'reviewing').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    interview: applications.filter(a => a.status === 'interview').length,
    offered: applications.filter(a => a.status === 'offered').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
            <p className="mt-2 text-gray-600">Track the status of your job applications</p>
          </div>
          <button
            onClick={fetchApplications}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg transition disabled:opacity-50"
            style={{backgroundColor: '#000116'}}
          >
            <svg className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-indigo-500">
          <p className="text-sm text-gray-600">Total Applications</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
          <p className="text-sm text-gray-600">Under Review</p>
          <p className="text-2xl font-bold text-gray-900">{stats.reviewing}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Shortlisted</p>
          <p className="text-2xl font-bold text-gray-900">{stats.shortlisted}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <p className="text-sm text-gray-600">Interviews</p>
          <p className="text-2xl font-bold text-gray-900">{stats.interview}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-2 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'all'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'all' ? {backgroundColor: '#000116'} : {}}
        >
          All ({stats.total})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'pending'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'pending' ? {backgroundColor: '#000116'} : {}}
        >
          Pending ({stats.pending})
        </button>
        <button
          onClick={() => setFilter('reviewing')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'reviewing'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'reviewing' ? {backgroundColor: '#000116'} : {}}
        >
          Reviewing ({stats.reviewing})
        </button>
        <button
          onClick={() => setFilter('shortlisted')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'shortlisted'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'shortlisted' ? {backgroundColor: '#000116'} : {}}
        >
          Shortlisted ({stats.shortlisted})
        </button>
        <button
          onClick={() => setFilter('interview')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'interview'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'interview' ? {backgroundColor: '#000116'} : {}}
        >
          Interview ({stats.interview})
        </button>
        <button
          onClick={() => setFilter('offered')}
          className={`px-4 py-2 rounded-lg transition ${
            filter === 'offered'
              ? 'text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={filter === 'offered' ? {backgroundColor: '#000116'} : {}}
        >
          Offered ({stats.offered})
        </button>
      </div>

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
          </h3>
          <p className="text-gray-600 mb-6">
            {filter === 'all' 
              ? 'Start by browsing available job openings and apply to positions that match your skills.'
              : `You don't have any applications in ${filter} status.`}
          </p>
          {filter === 'all' && (
            <button
              onClick={() => onNavigate('jobs')}
              className="px-6 py-3 text-white rounded-lg transition"
              style={{backgroundColor: '#000116'}}
            >
              Browse Jobs
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map((application) => (
            <div
              key={application._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">
                    {application.job?.title || 'Job Position'}
                  </h3>
                  <p className="text-gray-600">
                    {application.job?.department || 'Department'} • {application.job?.location || 'Location'}
                  </p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(application.status)}`}>
                  {getStatusIcon(application.status)} {application.status.toUpperCase()}
                </span>
              </div>

              {/* Progress Bar for active applications */}
              {!['rejected', 'withdrawn', 'offered'].includes(application.status) && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Application Progress</span>
                    <span className="text-sm font-medium text-indigo-600">
                      Step {getStatusStep(application.status)} of 5
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(getStatusStep(application.status) / 5) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-gray-500">
                    <span>Submitted</span>
                    <span>Review</span>
                    <span>Shortlist</span>
                    <span>Interview</span>
                    <span>Offer</span>
                  </div>
                </div>
              )}

              {/* Application Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Applied On</p>
                  <p className="font-medium text-gray-900">
                    {new Date(application.applied_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                {application.reviewed_at && (
                  <div>
                    <p className="text-sm text-gray-600">Status Updated</p>
                    <p className="font-medium text-gray-900">
                      {new Date(application.reviewed_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                )}
                {application.score && (
                  <div>
                    <p className="text-sm text-gray-600">Match Score</p>
                    <p className="font-medium text-gray-900">
                      {Math.round(application.score * 100)}%
                    </p>
                  </div>
                )}
              </div>

              {/* Feedback */}
              {application.feedback && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border-l-4 border-indigo-500">
                  <p className="text-sm font-medium text-gray-900 mb-1">Feedback from HR:</p>
                  <p className="text-gray-700">{application.feedback}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => onNavigate(`/candidate/jobs/${application.job_id}`)}
                  className="px-4 py-2 text-white border rounded-lg transition"
                  style={{backgroundColor: '#000116', borderColor: '#000116'}}
                >
                  View Job Details
                </button>
                {application.resume_url && (
                  <a
                    href={application.resume_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    View Resume
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CandidateApplicationsPage
