import React, { useState } from 'react'
import { PersonIcon, UnmuteIcon } from '@primer/octicons-react'

export default function ChatMessage({ message }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const isAI = message.role === 'ai'

  const handleTTS = () => {
    if (!('speechSynthesis' in window)) {
      alert("La synthèse vocale n'est pas supportée par votre navigateur.")
      return
    }
    
    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      const utterance = new SpeechSynthesisUtterance(message.content)
      utterance.onend = () => setIsPlaying(false)
      setIsPlaying(true)
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <div className={`d-flex gap-4 mb-5 ${!isAI ? 'flex-row-reverse' : ''}`}>
      <div className="flex-shrink-0 mt-1">
        {isAI ? (
          <img src="/Logo_G.REG.png" alt="G.REG" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
        ) : (
          <div className="color-bg-subtle border color-border-default rounded-2 d-flex flex-justify-center flex-items-center" style={{ width: '36px', height: '36px' }}>
            <PersonIcon className="color-fg-accent" />
          </div>
        )}
      </div>
      
      <div className={`d-flex flex-column gap-1 ${!isAI ? 'text-right flex-items-end' : ''}`} style={{ maxWidth: '85%' }}>
        <div className={`d-flex flex-items-center mb-2 px-1 ${!isAI ? 'flex-row-reverse' : ''}`}>
          <span className={`f5 text-bold text-uppercase ${isAI ? 'color-fg-accent' : 'color-fg-default'}`} style={{ letterSpacing: '0.05em' }}>
            {isAI ? 'Obsidian Architect' : 'Administrator'}
          </span>
          <span className={`f6 color-fg-muted ${isAI ? 'ml-4' : 'mr-4'}`}>12:45 PM</span>
        </div>
        
        <div 
          className={`f4 p-4 rounded-3 text-left ${isAI ? 'color-bg-transparent px-0' : 'color-bg-subtle'}`} 
          style={{ lineHeight: '1.6' }}
        >
          {message.content}
        </div>
        
        {isAI && (
          <div className="d-flex gap-2 mt-1">
            <button 
              className={`btn-octicon f6 ${isPlaying ? 'color-fg-accent' : ''}`} 
              onClick={handleTTS}
              aria-label="Lire le message à voix haute"
              title="Text-to-Speech"
            >
              <UnmuteIcon />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
