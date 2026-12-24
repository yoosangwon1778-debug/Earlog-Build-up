import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import Button from '../components/Button'
import { useAuth } from '../contexts/AuthContext'
import './RequireAuth.css'

const RequireAuth = () => {
  const { user, loading, loadError, checkLogin } = useAuth()

  if (user) return <Outlet />
  if (loading) return null
  if (loadError) {
    return (
      <main className='require-auth'>
        <p className='require-auth-text' role='alert'>{loadError}</p>
        <Button onClick={checkLogin}>다시 시도</Button>
      </main>
    )
  }
  return <Navigate to='/login' replace />
}

export default RequireAuth
