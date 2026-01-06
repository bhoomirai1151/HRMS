import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function CandidateJobsPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')

  // Sample job postings data
  const jobPostings = [
    {
      id: 1,
      title: 'Senior Product Designer',
      department: 'Design & Product',
      location: 'Remote',
      type: 'Full-time',
      experience: '5+ Years',
      postedDate: 'Posted 2 days ago'
    },
    {
      id: 2,
      title: 'Frontend Engineer',
      department: 'Engineering',
      location: 'New York, USA',
      type: 'Full-time',
      experience: '3+ Years',
      postedDate: 'Posted 5 days ago'
    },
    {
      id: 3,
      title: 'HR Manager',
      department: 'People Operations',
      location: 'London, UK',
      type: 'Full-time',
      experience: '7+ Years',
      postedDate: 'Posted 1 week ago'
    },
    {
      id: 4,
      title: 'Marketing Specialist',
      department: 'Marketing',
      location: 'Remote',
      type: 'Part-time',
      experience: '2+ Years',
      postedDate: 'Posted 3 days ago'
    },
    {
      id: 5,
      title: 'Data Analyst',
      department: 'Data Science',
      location: 'Berlin, DE',
      type: 'Contract',
      experience: '4+ Years',
      postedDate: 'Posted 2 weeks ago'
    },
    {
      id: 6,
      title: 'Customer Success Lead',
      department: 'Sales & Success',
      location: 'Austin, USA',
      type: 'Full-time',
      experience: '5+ Years',
      postedDate: 'Posted 1 day ago'
    }
  ]

  // Filter jobs based on search and filters
  const filteredJobs = jobPostings.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.department.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase())
    const matchesDepartment = !departmentFilter || job.department.toLowerCase().includes(departmentFilter.toLowerCase())
    
    return matchesSearch && matchesLocation && matchesDepartment
  })

  // Function to get badge color based on job type
  const getTypeColor = (type) => {
    switch(type) {
      case 'Full-time':
        return 'bg-blue-100 text-blue-700'
      case 'Part-time':
        return 'bg-purple-100 text-purple-700'
      case 'Contract':
        return 'bg-orange-100 text-orange-700'
      case 'Remote':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                <path d="M2 17l10 5 10-5"/>
                <path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-xl font-semibold text-neutral-800">Lumina Careers</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                logout()
                navigate('/candidate/login')
              }}
              className="px-4 py-2 text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">
            Build the future of work with us
          </h1>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            We are looking for passionate individuals who want to make a difference. Explore our open roles and find your place at Lumina.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="bg-white border-b border-neutral-200 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-4 flex-wrap">
            {/* Search Input */}
            <div className="flex-1 min-w-[300px] relative">
              <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Search by role, keyword, or team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Location Filter */}
            <div className="relative min-w-[200px]">
              <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <input
                type="text"
                placeholder="Location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Department Filter */}
            <div className="relative min-w-[200px]">
              <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"/>
                <rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/>
                <rect x="3" y="14" width="7" height="7"/>
              </svg>
              <input
                type="text"
                placeholder="Department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
                onClick={() => navigate(`/candidate/jobs/${job.id}`)}
              >
                {/* Job Title */}
                <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                  {job.title}
                </h3>
                
                {/* Department */}
                <p className="text-sm text-blue-600 mb-4">{job.department}</p>

                {/* Job Details */}
                <div className="space-y-2 mb-4">
                  {/* Location */}
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${job.location === 'Remote' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      <svg className="w-3 h-3 inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      {job.location}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(job.type)}`}>
                      <svg className="w-3 h-3 inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                      {job.type}
                    </span>
                  </div>

                  {/* Experience */}
                  <div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      <svg className="w-3 h-3 inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      {job.experience}
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                  <span className="text-xs text-neutral-500">{job.postedDate}</span>
                  <button className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition-colors duration-200">
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredJobs.length === 0 && (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <h3 className="text-xl font-semibold text-neutral-900 mb-2">No jobs found</h3>
              <p className="text-neutral-600">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default CandidateJobsPage