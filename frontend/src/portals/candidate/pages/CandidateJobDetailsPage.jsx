import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../shared/hooks/useAuth'

function CandidateJobDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { logout } = useAuth()
  
  // Sample job details (in real app, fetch based on id)
  const jobDetails = {
    id: 1,
    title: 'Senior Product Designer',
    department: 'Design & Product',
    location: 'San Francisco, CA (Hybrid)',
    type: 'Full-time',
    about: 'We are looking for a Senior Product Designer to join our core product team. You will play a pivotal role in shaping the future of our platform, working closely with engineers and product managers to deliver intuitive and beautiful user experiences. If you are passionate about solving complex problems through design and have a keen eye for detail, we\'d love to hear from you.',
    responsibilities: [
      'Lead design projects across the entire product lifecycle and multiple product launches.',
      'Work with small multi-disciplinary teams. You\'ll partner closely with engineering, product, and business folks to find elegant but practical solutions to design challenges.',
      'Rapidly produce multiple concepts and prototypes, knowing when to apply pixel-perfect attention to detail, and when to meaningful sketches.',
      'Be autonomous. You\'ll take full ownership of your work, and you take responsibility for every last detail, every step of the way.'
    ],
    requirements: [
      '5+ years of experience in product design, UI/UX, or related fields.',
      'A strong portfolio showcasing your design process, problem-solving skills, and visual design ability.',
      'Proficiency with modern design tools like Figma, Framer, or Sketch.',
      'Experience with design systems and maintaining consistency across products.',
      'Excellent communication skills and the ability to articulate design decisions clearly.'
    ]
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
          <button
            onClick={() => {
              logout()
              navigate('/candidate/login')
            }}
            className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-800 font-medium"
          >
            Employee Login
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Back Button */}
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-8 transition-colors duration-200"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span className="text-sm font-medium">Back to Open Positions</span>
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8 mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-4">
            {jobDetails.title}
          </h1>

          {/* Job Meta */}
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"/>
                <rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/>
                <rect x="3" y="14" width="7" height="7"/>
              </svg>
              {jobDetails.department}
            </span>
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {jobDetails.location}
            </span>
            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              {jobDetails.type}
            </span>
          </div>
        </div>

        {/* Job Details */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-8 mb-8">
          {/* About the Role */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">About the Role</h2>
            <p className="text-neutral-700 leading-relaxed">
              {jobDetails.about}
            </p>
          </section>

          {/* What You'll Do */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">What You'll Do</h2>
            <ul className="space-y-3">
              {jobDetails.responsibilities.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-blue-600 font-bold">•</span>
                  <span className="text-neutral-700 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* What We're Looking For */}
          <section>
            <h2 className="text-2xl font-bold text-neutral-900 mb-4">What We're Looking For</h2>
            <ul className="space-y-3">
              {jobDetails.requirements.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-blue-600 font-bold">•</span>
                  <span className="text-neutral-700 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>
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
              onClick={() => navigate(`/candidate/apply/${id}`)}
              className="px-6 py-3 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors duration-200 flex items-center gap-2"
            >
              Apply for this Position
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CandidateJobDetailsPage