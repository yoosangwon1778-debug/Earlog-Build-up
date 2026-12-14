import React from 'react'
import AuthLayout from './auth/AuthLayout'

const Login = () => {
  return (
    <AuthLayout intro={<p>왼쪽</p>}>
      <p>오른쪽</p>
    </AuthLayout>
  )
}

export default Login