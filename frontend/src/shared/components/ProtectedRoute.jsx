import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/ui/Spinner'

function ProtectedRoute({ children, requiredPortal }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredPortal && user?.portal !== requiredPortal) {
    // Redirect to their portal's dashboard
    return <Navigate to={`/${user.portal}/dashboard`} replace />
  }

  return children
}

export default ProtectedRoute
