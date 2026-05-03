import React, { useState } from 'react'
import { SignInIcon } from '@primer/octicons-react'

export default function Login({ onLogin, onReturnHome }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username && password) {
      onLogin()
    }
  }

  return (
    <div className="d-flex flex-column flex-justify-center flex-items-center width-full height-full color-bg-default">
      <div className="Box color-shadow-large p-4 text-center" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="d-flex flex-justify-center mb-4 mt-2">
          <button className="btn-invisible border-0 p-0" onClick={onReturnHome} style={{ cursor: 'pointer' }}>
            <img src="/Gros_logo_G.REG.png" alt="G.REG Logo" style={{ maxWidth: '160px', height: 'auto' }} />
          </button>
        </div>
        <h1 className="h3 mb-1">G.REG</h1>
        <p className="color-fg-muted f6 mb-4">v2.4 Enterprise</p>
        
        <form onSubmit={handleSubmit} className="text-left">
          <div className="form-group mb-3">
            <div className="form-group-header">
              <label htmlFor="username">Identifiant</label>
            </div>
            <div className="form-group-body">
              <input 
                className="form-control width-full" 
                type="text" 
                id="username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Entrez votre identifiant"
                required
              />
            </div>
          </div>
          
          <div className="form-group mb-4">
            <div className="form-group-header">
              <label htmlFor="password">Mot de passe</label>
            </div>
            <div className="form-group-body">
              <input 
                className="form-control width-full" 
                type="password" 
                id="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                required
              />
            </div>
          </div>
          
          <button className="btn width-full d-flex flex-justify-center flex-items-center gap-2 color-bg-accent-emphasis color-fg-on-emphasis border-0" type="submit">
            <SignInIcon /> Se connecter
          </button>
        </form>
      </div>
    </div>
  )
}
