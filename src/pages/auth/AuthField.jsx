// 26
import React from 'react'
import './AuthField.css'

const AuthField = ({ id, label, type = 'text', placeholder, value, onChange, error }) => {
  return (
    <div className='auth-field'>
      <label className='auth-label' htmlFor={id}>{label}</label>
      <input
        className={error ? 'auth-input is-error' : 'auth-input'}
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && <p className='auth-error' id={`${id}-err`}>{error}</p>}
    </div>
  )
}

export default AuthField