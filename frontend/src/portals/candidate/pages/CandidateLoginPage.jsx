import Logo from '../../../components/Logo'
import LoginForm from '../../../components/LoginForm'

function CandidateLoginPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-10 w-full max-w-md">
        <Logo />
        
        <h1 className="text-2xl font-semibold text-neutral-800 text-center mb-2">
          Bhoomi's HRMS
        </h1>
        
        <p className="text-neutral-400 text-center text-sm mb-8">
          Candidate Portal
        </p>

        <LoginForm />

        <div className="text-center pt-6 border-t border-neutral-100 mt-6">
          <p className="text-xs text-neutral-400">
            © 2026 Bhoomi's HRMS
          </p>
        </div>
      </div>
    </div>
  )
}

export default CandidateLoginPage
