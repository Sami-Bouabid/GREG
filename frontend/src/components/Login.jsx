import React, { useState } from 'react'
import { auth } from '../firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { setAuthToken } from '../lib/api'

export default function Login({ onLogin, onReturnHome }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (username && password) {
      try {
        if (auth) {
          const userCredential = await signInWithEmailAndPassword(auth, username, password)
          const token = await userCredential.user.getIdToken()
          setAuthToken(token)
          onLogin()
        } else {
          // Dev Mode fallback
          const devToken = `dev:${username.replace(/[^a-zA-Z0-9]/g, '')}:${username}@dev.local`
          setAuthToken(devToken)
          onLogin()
        }
      } catch (err) {
        setError("Erreur de connexion. Vérifiez vos identifiants.")
        console.error(err)
      }
    }
  }

  return (
    <div className="d-flex flex-column flex-justify-center flex-items-center width-full height-full color-bg-canvas">
      <div className="mb-4 text-center">
        <button className="btn-invisible border-0 p-0" onClick={onReturnHome} style={{ cursor: 'pointer' }}>
          <img src="/Gros_logo_G.REG.png" alt="G.REG Logo" style={{ height: '48px', width: 'auto' }} />
        </button>
        <h1 className="h3 mt-3 mb-1 font-weight-light text-normal">Sign in to G.REG</h1>
      </div>

      {error && (
        <div className="flash flash-error mb-3" style={{ width: '340px' }}>
          {error}
        </div>
      )}

      <div className="Box color-shadow-medium p-3" style={{ width: '340px', backgroundColor: 'var(--color-canvas-subtle)' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <div className="form-group-header">
              <label htmlFor="username">Username or email address</label>
            </div>
            <div className="form-group-body">
              <input 
                className="form-control width-full input-contrast" 
                type="text" 
                id="username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div className="form-group mb-4">
            <div className="form-group-header">
              <label htmlFor="password">Password</label>
            </div>
            <div className="form-group-body">
              <input 
                className="form-control width-full input-contrast" 
                type="password" 
                id="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <button className="btn btn-primary btn-block" type="submit">
            Sign in
          </button>
        </form>
      </div>
      
      <p className="mt-4 color-fg-muted f6">
        <a href="#" className="color-fg-accent">Create an account</a> · <a href="#" className="color-fg-accent">Forgot password?</a>
      </p>
    </div>
  )
}
