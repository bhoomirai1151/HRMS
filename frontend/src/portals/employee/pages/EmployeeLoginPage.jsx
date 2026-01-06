import Logo from '../../../components/Logo'

function EmployeeLoginPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-10 w-full max-w-md">
        <Logo />
        
        <h1 className="text-2xl font-semibold text-neutral-800 text-center mb-2">
          Lumina HR
        </h1>
        
        <p className="text-neutral-400 text-center text-sm mb-4">
          Employee Portal
        </p>
        
        <p className="text-center text-sm text-neutral-600 mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          📧 <strong>Demo Email:</strong> employee@luminahrms.com<br/>
          🔐 <strong>Demo Password:</strong> Employee@123456
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-900">
            Welcome to the Employee Portal! You can view your attendance, leave requests, and personal information here.
          </p>
        </div>

        <div className="text-center pt-6 border-t border-neutral-100">
          <p className="text-xs text-neutral-400">
            © 2024 Lumina Enterprise Systems
          </p>
        </div>
      </div>
    </div>
  )
}

export default EmployeeLoginPage
