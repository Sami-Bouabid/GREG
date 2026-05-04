import React from 'react'
import { ServerIcon, ShieldCheckIcon, GraphIcon, ChevronRightIcon } from '@primer/octicons-react'

export default function LandingPage({ onEnter }) {
  React.useEffect(() => {
    // Landing page is always dark. Save and restore user's chosen theme on leave.
    const prevMode = document.documentElement.getAttribute('data-color-mode')
    document.documentElement.setAttribute('data-color-mode', 'dark')
    document.documentElement.setAttribute('data-dark-theme', 'dark')
    document.documentElement.setAttribute('data-light-theme', 'light')
    return () => {
      if (prevMode) document.documentElement.setAttribute('data-color-mode', prevMode)
    }
  }, [])

  return (
    <div className="d-flex flex-column width-full min-height-vh-100 color-bg-default color-fg-default">
      {/* Navbar */}
      <div className="Header">
        <div className="Header-item">
          <button className="btn-invisible border-0 p-0" onClick={() => window.scrollTo(0,0)} style={{ cursor: 'pointer' }}>
            <img src="/Logo_G.REG.png" alt="G.REG Logo" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
          </button>
        </div>
        <div className="Header-item Header-item--full">
          <span className="f4 text-bold color-fg-muted ml-2">Enterprise Hub</span>
        </div>
        <div className="Header-item mr-0">
          <button className="btn btn-invisible color-fg-muted mr-3">Documentation</button>
          <button className="btn btn-primary d-inline-flex flex-items-center gap-2" onClick={onEnter}>
            Se connecter <ChevronRightIcon />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <main className="flex-1 d-flex flex-column flex-justify-center flex-items-center text-center p-responsive py-6 py-md-10 py-lg-12">
        <div className="mb-4">
          <img src="/Gros_logo_G.REG.png" alt="G.REG Hero" style={{ height: '120px', width: 'auto' }} />
        </div>
        
        <h1 className="f00-light mb-3 color-fg-default" style={{ letterSpacing: '-0.02em' }}>
          L'architecture <span className="color-fg-accent text-bold">LLM</span> au niveau Entreprise.
        </h1>
        
        <p className="f3 color-fg-muted mb-6 col-md-8 mx-auto" style={{ lineHeight: '1.5' }}>
          G.REG orchestre vos modèles d'IA avec une précision millimétrée. 
          Gérez vos quotas de tokens, routez vos requêtes intelligemment et gardez le contrôle total sur votre infrastructure sémantique.
        </p>
        
        <div className="d-flex gap-4">
          <button className="btn btn-primary btn-large f3 px-5 py-3 d-inline-flex flex-items-center gap-2" onClick={onEnter}>
            S'inscrire <ChevronRightIcon size={24} />
          </button>
        </div>

        {/* Features Grid */}
        <div className="d-flex flex-wrap flex-justify-center gap-4 mt-8 pt-8 width-full" style={{ maxWidth: '1000px' }}>
          <div className="col-12 col-md-3 Box color-shadow-medium p-4 text-left">
            <ServerIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2">Routage Dynamique</h3>
            <p className="f6 color-fg-muted mb-3">Basculement automatique entre Gemini 1.5 Pro et les modèles locaux selon la charge.</p>
            <span className="Label Label--success text-uppercase">Actif</span>
          </div>
          
          <div className="col-12 col-md-3 Box color-shadow-medium p-4 text-left">
            <GraphIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2">Quotas & Tokens</h3>
            <p className="f6 color-fg-muted mb-3">Surveillance en temps réel des limites de requêtes (RPM/TPM) par clé API.</p>
            <span className="Label Label--accent text-uppercase">Monitoring</span>
          </div>
          
          <div className="col-12 col-md-3 Box color-shadow-medium p-4 text-left">
            <ShieldCheckIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2">Sécurité Obsidian</h3>
            <p className="f6 color-fg-muted mb-3">Isolation complète des contextes et nettoyage automatique des vecteurs de données.</p>
            <span className="Label Label--done text-uppercase">AES-256 Verified</span>
          </div>
        </div>
      </main>
      
      <footer className="py-4 text-center border-top color-border-default">
        <span className="f6 color-fg-muted text-uppercase" style={{ letterSpacing: '0.1em' }}>© 2026 G.REG Systems - The Obsidian Architect</span>
      </footer>
    </div>
  )
}
