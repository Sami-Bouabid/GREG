import React, { useState, useEffect } from 'react'
import { PlusIcon, CommentDiscussionIcon, GearIcon, QuestionIcon } from '@primer/octicons-react'
import { fetchConversations } from '../lib/api'

export default function Sidebar({ onReturnHome, onSelectConversation, activeConversationId, onNewChat }) {
  const [conversations, setConversations] = useState([])

  const loadConversations = async () => {
    try {
      const data = await fetchConversations()
      setConversations(data || [])
    } catch (err) {
      console.error("Failed to fetch conversations", err)
    }
  }

  useEffect(() => {
    loadConversations()
    const interval = setInterval(loadConversations, 10000)
    return () => clearInterval(interval)
  }, [activeConversationId])

  return (
    <aside className="d-none d-md-flex flex-column height-full border-right color-border-default color-bg-subtle flex-shrink-0" style={{ width: '256px' }}>
      <div className="p-3 d-flex flex-items-center gap-2 border-bottom color-border-default">
        <button className="btn-invisible border-0 p-0" onClick={onReturnHome} style={{ cursor: 'pointer' }}>
          <img src="/Logo_G.REG.png" alt="G.REG" style={{ height: '24px', width: 'auto', objectFit: 'contain' }} />
        </button>
        <div>
          <h1 className="h5 m-0 color-fg-default">G.REG</h1>
          <p className="f6 color-fg-muted m-0">v2.4 Enterprise</p>
        </div>
      </div>
      
      <div className="p-3 border-bottom color-border-default">
        <button 
          className="btn btn-primary btn-block"
          onClick={onNewChat}
        >
          <PlusIcon /> New Chat
        </button>
      </div>
      
      <div className="flex-1 overflow-auto">
        <nav className="SideNav border-0">
          <div className="SideNav-subItem color-fg-muted text-bold px-3 py-2 mt-2" style={{ fontSize: '12px', textTransform: 'uppercase' }}>
            History
          </div>
          
          {conversations.map(conv => (
            <button 
              key={conv.id}
              className="SideNav-item d-flex flex-items-center gap-2 border-0 w-full text-left"
              onClick={() => onSelectConversation(conv.id)}
              aria-current={activeConversationId === conv.id ? 'page' : undefined}
            >
              <CommentDiscussionIcon className="color-fg-muted" /> 
              <span className="f6 css-truncate css-truncate-target flex-1">{conv.premier_message || 'Nouvelle conversation'}</span>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="px-3 py-2 color-fg-muted f6">
              Aucun historique
            </div>
          )}
        </nav>
      </div>
      
      <div className="mt-auto border-top color-border-default">
        <nav className="SideNav border-0">
          <button className="SideNav-item d-flex flex-items-center gap-2 border-0 w-full text-left">
            <GearIcon className="color-fg-muted" /> <span className="f6">Settings</span>
          </button>
          <button className="SideNav-item d-flex flex-items-center gap-2 border-0 w-full text-left">
            <QuestionIcon className="color-fg-muted" /> <span className="f6">Support</span>
          </button>
        </nav>
      </div>
    </aside>
  )
}
