import { useState, useEffect } from 'react'
import { useOutletContext, useParams } from 'react-router-dom'
import { candidateService } from '../../../services/candidateService'

function CandidateJobDetailsPage() {
  const { onNavigate } = useOutletContext()
  const { id: jobId } = useParams()
  const [jobDetails, setJobDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchJobDetails()
  }, [jobId])

  const fetchJobDetails = async () => {
    if (!jobId) {
      setError('Job ID not found')
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const response = await candidateService.getJobById(jobId)
      
      if (response.success) {
        setJobDetails(response.data.job)
      } else {
        setError(response.message || 'Job not found')
      }
    } catch (error) {
      console.error('Failed to fetch job details:', error)
      setError(error.message || 'Failed to load job details')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{borderColor: '#000116'}}></div>
      </div>
    )
  }

  if (error || !jobDetails) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-800">{error || 'Job not found'}</p>
          <button
            onClick={() => onNavigate('jobs')}
            className="mt-4 px-4 py-2 text-white rounded-lg transition"
            style={{backgroundColor: '#000116'}}
          >
            Back to Jobs
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-neutral-50">
      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Back Button */}
        <button
          onClick={() => onNavigate('jobs')}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-8 transition-colors duration-200"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5"></path>
            <path d="M12 19l-7-7 7-7"></path>
          </svg>
          <span className="text-sm font-medium">Back to Open Positions</span>
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8 mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-4">
            {jobDetails.title}
          </h1>

          {/* Job Meta */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2 text-blue-600">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span className="text-sm font-medium">{jobDetails.location || 'Location not specified'}</span>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span className="text-sm font-medium">{jobDetails.type || 'Full-time'}</span>
            </div>
            <div className="flex items-center gap-2 text-purple-600">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span className="text-sm font-medium">{jobDetails.department}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              {jobDetails.department}
            </span>
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              {jobDetails.location}
            </span>
            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              {jobDetails.type}
            </span>
          </div>

          {/* Apply Button */}
          <button
            onClick={() => onNavigate('apply', jobId)}
            className="px-6 py-3 text-white font-medium rounded-lg transition-colors duration-200"
            style={{backgroundColor: '#000116'}}
          >
            Apply for this Position
          </button>
        </div>

        {/* Job Details */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8 mb-8">
          {/* About the Role */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">About the Role</h2>
            <p className="text-neutral-700 leading-relaxed">
              {jobDetails.description || 'No description available for this position.'}
            </p>
          </section>

          {/* Requirements */}
          {jobDetails.requirements && (
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-neutral-900 mb-4">Requirements</h2>
              <div className="text-neutral-700 leading-relaxed">
                {typeof jobDetails.requirements === 'string' ? (
                  <p>{jobDetails.requirements}</p>
                ) : Array.isArray(jobDetails.requirements) ? (
                  <ul className="space-y-3">
                    {jobDetails.requirements.map((req, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          )}
        </div>

        {/* Apply Section */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">
                Interested in this role?
              </h3>
              <p className="text-neutral-600">
                Join us and help build the future.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('apply', jobId)}
              className="px-6 py-3 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
              style={{backgroundColor: '#000116'}}
            >
              Apply for this Position
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14"></path>
                <path d="M12 5l7 7-7 7"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CandidateJobDetailsPage
