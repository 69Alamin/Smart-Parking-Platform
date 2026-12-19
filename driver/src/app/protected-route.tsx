import { Navigate, Outlet } from 'react-router-dom'

export function ProtectedRoute() {
  const isAuthenticated = localStorage.getItem('parkflow_session') === 'active'
  return isAuthenticated ? <Outlet /> : <Navigate to="/driver/login" replace />
}
