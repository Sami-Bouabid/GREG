import React, { useState, useEffect } from 'react'
import Sidebar from './Sidebar'
import MainChat from './MainChat'
import { BellIcon, PersonIcon, MoonIcon, SunIcon, HubotIcon } from '@primer/octicons-react'
import { fetchModels } from '../lib/api'

export default function Layout({ onLogout, theme, toggleTheme, onReturnHome }) {
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [currentConversationId, setCurrentConversationId] = useState(null)

  useEffect(() => {
    const loadModels = async () => {
      try {
        const data = await fetchModels()
        setModels(data)
        if (data.length > 0) {
          setSelectedModel(data[0].id)
        }
      } catch (err) {
        console.error("Failed to load models", err)
      }
    }
    loadModels()
  }, [])

  return (
    <div className="d-flex width-full height-full color-bg-default color-fg-default overflow-hidden">
      <Sidebar 
        onReturnHome={onReturnHome} 
        onSelectConversation={setCurrentConversationId} 
        activeConversationId={currentConversationId}
        onNewChat={() => setCurrentConversationId(null)}
      />
      <main className="d-flex flex-column flex-1 position-relative overflow-hidden color-bg-default">
        <div className="Header border-bottom color-border-default">
          <div className="Header-item d-flex flex-items-center gap-3">
            <HubotIcon className="color-fg-muted" />
            <select 
              className="form-select form-select-sm f5 text-bold color-bg-transparent color-fg-default border-0" 
              value={selectedModel || ''} 
              onChange={(e) => setSelectedModel(e.target.value)}
              style={{ cursor: 'pointer', outline: 'none', boxShadow: 'none' }}
            >
              {models.length > 0 ? (
                models.map(m => (
                  <option key={m.id} value={m.id} className="color-bg-default color-fg-default">{m.name}</option>
                ))
              ) : (
                <option value="">Chargement...</option>
              )}
            </select>
          </div>
          
          <div className="Header-item Header-item--full"></div>
          
          <div className="Header-item mr-0">
            <button className="btn-octicon color-fg-default" aria-label="Toggle theme" title="Changer de thème" onClick={toggleTheme}>
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <button className="btn-octicon color-fg-default" aria-label="Notifications" title="Notifications">
              <BellIcon />
            </button>
            <button className="btn-octicon color-fg-default" aria-label="Profile" onClick={onLogout} title="Déconnexion">
              <PersonIcon />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto color-bg-default">
          <MainChat 
            conversationId={currentConversationId} 
            selectedModel={selectedModel} 
            onConversationCreated={setCurrentConversationId} 
          />
        </div>
      </main>
    </div>
  )
}
