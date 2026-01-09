import Logo from '../components/Logo'
import RegisterForm from '../components/RegisterForm'
import AuthLayout from '../shared/layouts/AuthLayout'

function RegisterPage() {
  return (
    <AuthLayout>
      {/* White card container */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-10 w-full">
        
        {/* Logo component */}
        <Logo />
        
        {/* Heading */}
        <h1 className="text-2xl font-semibold text-neutral-800 text-center mb-2">
          Bhoomi's HRMS
        </h1>
        
        {/* Subheading */}
        <p className="text-neutral-400 text-center text-sm mb-8">
          Create a new account
        </p>
        
        {/* Register form component */}
        <RegisterForm />
        
        {/* Footer text */}
        <div className="mt-8 pt-6 border-t border-neutral-100">
          <p className="text-xs text-center text-neutral-400">
            © 2024 Bhoomi Enterprise Systems. All rights reserved.
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default RegisterPage
