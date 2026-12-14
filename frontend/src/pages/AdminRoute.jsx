import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute() { const { user, isLoading } = useAuth(); if (isLoading) return <div className="px-5 py-24">Loading...</div>; return user?.role === 'admin' || user?.role === 'staff' ? <Outlet /> : <Navigate to="/account" replace /> }
