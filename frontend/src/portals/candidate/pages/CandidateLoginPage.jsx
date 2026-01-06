import Logo from '../../../components/Logo'
import LoginForm from '../../../components/LoginForm'
import AuthLayout from '../../../shared/layouts/AuthLayout'

function CandidateLoginPage() {
  return (
    <AuthLayout>
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-10 w-full">
        <Logo />
        
        <h1 className="text-2xl font-semibold text-neutral-800 text-center mb-2">
          Lumina HR
        </h1>
        
        <p className="text-neutral-400 text-center text-sm mb-4">
          Candidate Portal
        </p>
        
        <p className="text-center text-sm text-neutral-600 mb-8 p-4 bg-purple-50 rounded-lg border border-purple-200">
          📧 <strong>Demo Email:</strong> candidate@luminahrms.com<br/>
          🔐 <strong>Demo Password:</strong> Candidate@123456
        </p>

        <LoginForm />

        <div className="text-center pt-6 border-t border-neutral-100 mt-6">
          <p className="text-xs text-neutral-400">
            © 2024 Lumina Enterprise Systems
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default CandidateLoginPage
