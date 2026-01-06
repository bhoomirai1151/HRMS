import Logo from '../components/Logo'
import LoginForm from '../components/LoginForm'

function LoginPage({ onLogin }) {
  return (
    // Full screen container with light gray background
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4 py-8">
      
      {/* White card container */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-10 w-full max-w-md">
        
        {/* Logo component */}
        <Logo />
        
        {/* Heading */}
        <h1 className="text-2xl font-semibold text-neutral-800 text-center mb-2">
          Lumina HR
        </h1>
        
        {/* Subheading */}
        <p className="text-neutral-400 text-center text-sm mb-8">
          Sign in to your employee portal
        </p>
        
        {/* Login form component - pass onLogin function */}
        <LoginForm onLogin={onLogin} />
        
        {/* Footer text */}
        <div className="mt-8 pt-6 border-t border-neutral-100">
          <p className="text-xs text-center text-neutral-400">
            © 2024 Lumina Enterprise Systems. Protected by reCAPTCHA.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage