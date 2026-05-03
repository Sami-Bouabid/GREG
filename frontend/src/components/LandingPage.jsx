import React from 'react'
import { ServerIcon, ShieldCheckIcon, GraphIcon, ChevronRightIcon } from '@primer/octicons-react'

export default function LandingPage({ onEnter }) {
  // Force dark theme for landing page to keep the premium "Obsidian" look
  React.useEffect(() => {
    document.documentElement.setAttribute('data-color-mode', 'dark')
    document.documentElement.setAttribute('data-dark-theme', 'dark')
  }, [])

  return (
    <div className="d-flex flex-column width-full min-height-vh-100 color-bg-default color-fg-default">
      {/* Navbar */}
      <header className="d-flex flex-justify-between flex-items-center px-4 py-3 border-bottom color-border-default">
        <div className="d-flex flex-items-center gap-3">
          <button className="btn-invisible border-0 p-0" onClick={() => window.scrollTo(0,0)} style={{ cursor: 'pointer' }}>
            <img src="/Gros_logo_G.REG.png" alt="G.REG Logo" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
          </button>
          <div className="border-left color-border-default height-full" style={{ height: '24px', margin: '0 8px' }}></div>
          <span className="f4 text-bold color-fg-muted text-uppercase" style={{ letterSpacing: '0.1em' }}>Enterprise Hub</span>
        </div>
        <div>
          <button className="btn btn-invisible color-fg-muted mr-3">Documentation</button>
          <button className="btn d-inline-flex flex-items-center gap-2 color-bg-accent-emphasis color-fg-on-emphasis border-0" onClick={onEnter}>
            Accéder à l'interface <ChevronRightIcon />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 d-flex flex-column flex-justify-center flex-items-center text-center px-4 py-8">
        <div className="mb-6">
          <img src="/Gros_logo_G.REG.png" alt="G.REG Hero" style={{ maxWidth: '300px', height: 'auto', filter: 'drop-shadow(0 0 40px rgba(9, 105, 218, 0.4))' }} />
        </div>
        
        <h1 className="f00-light mb-3 color-fg-default" style={{ fontSize: '4rem', letterSpacing: '-0.02em' }}>
          L'architecture <span className="color-fg-accent">LLM</span> au niveau Entreprise.
        </h1>
        
        <p className="f3 color-fg-muted mb-6" style={{ maxWidth: '800px', lineHeight: '1.5' }}>
          G.REG orchestre vos modèles d'IA avec une précision millimétrée. 
          Gérez vos quotas de tokens, routez vos requêtes intelligemment et gardez le contrôle total sur votre infrastructure sémantique.
        </p>
        
        <div className="d-flex gap-4">
          <button className="btn btn-large f3 px-5 py-3 d-inline-flex flex-items-center gap-2 color-bg-accent-emphasis color-fg-on-emphasis border-0" onClick={onEnter}>
            Initialiser la Session <ChevronRightIcon size={24} />
          </button>
        </div>

        {/* Features Grid */}
        <div className="d-flex flex-wrap flex-justify-center gap-4 mt-8 pt-8 width-full" style={{ maxWidth: '1000px' }}>
          <div className="col-12 col-md-3 color-bg-subtle border color-border-default rounded-3 p-4 text-left color-shadow-small">
            <ServerIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2 text-uppercase">Routage Dynamique</h3>
            <p className="f6 color-fg-muted mb-3">Basculement automatique entre Gemini 1.5 Pro et les modèles locaux selon la charge.</p>
            <span className="Label Label--success text-uppercase">Actif</span>
          </div>
          
          <div className="col-12 col-md-3 color-bg-subtle border color-border-default rounded-3 p-4 text-left color-shadow-small">
            <GraphIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2 text-uppercase">Quotas & Tokens</h3>
            <p className="f6 color-fg-muted mb-3">Surveillance en temps réel des limites de requêtes (RPM/TPM) par clé API.</p>
            <span className="Label Label--accent text-uppercase">Monitoring</span>
          </div>
          
          <div className="col-12 col-md-3 color-bg-subtle border color-border-default rounded-3 p-4 text-left color-shadow-small">
            <ShieldCheckIcon size={24} className="color-fg-accent mb-3" />
            <h3 className="h4 mb-2 text-uppercase">Sécurité Obsidian</h3>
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
