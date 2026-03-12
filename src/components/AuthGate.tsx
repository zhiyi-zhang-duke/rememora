import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LoadingScreen } from './LoadingScreen'

export function ProtectedLayout() {
  const { ready, user } = useAuth()
  const location = useLocation()

  if (!ready) {
    return <LoadingScreen />
  }

  if (!user) {
    return <Navigate to="/" replace state={{ redirectTo: location.pathname }} />
  }

  return <Outlet />
}

export function PublicOnlyLayout() {
  const { ready, user } = useAuth()

  if (!ready) {
    return <LoadingScreen />
  }

  if (user) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}
