import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores'

export function CustomerRoute() {
  const customer = useAuthStore((state) => state.customer)
  const location = useLocation()
  return customer ? <Outlet /> : <Navigate to="/login" state={{ from: location.pathname }} replace />
}

export function AdminRoute() {
  const admin = useAuthStore((state) => state.admin)
  const location = useLocation()
  return admin ? <Outlet /> : <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
}
