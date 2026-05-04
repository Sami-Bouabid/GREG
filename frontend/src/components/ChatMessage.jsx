import React, { useState } from 'react'
import { PersonIcon, UnmuteIcon } from '@primer/octicons-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ChatMessage({ message }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const isAI = message.role === 'ai' || message.role === 'assistant'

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
    <div className="TimelineItem pt-0 pb-4">
      <div className="TimelineItem-avatar">
        {isAI ? (
          <div className="avatar circle color-bg-sponsors-premium d-flex flex-justify-center flex-items-center" style={{ width: '32px', height: '32px' }}>
            <img src="/Logo_G.REG.png" alt="G.REG" style={{ height: '20px', width: 'auto', objectFit: 'contain' }} />
          </div>
        ) : (
          <div className="avatar circle color-bg-default border color-border-default d-flex flex-justify-center flex-items-center" style={{ width: '32px', height: '32px' }}>
            <PersonIcon className="color-fg-muted" />
          </div>
        )}
      </div>
      
      <div className="TimelineItem-body">
        <div className="Box color-shadow-small">
          <div className="Box-header d-flex flex-items-center color-bg-subtle color-border-default">
            <h3 className="Box-title flex-auto f5 text-normal">
              <strong>{isAI ? (message.model_id || 'Obsidian Architect') : 'Administrator'}</strong>
              <span className="color-fg-muted text-normal ml-1">commented</span>
            </h3>
            {isAI && (
              <div className="d-flex flex-items-center">
                <button 
                  className={`btn-octicon p-0 ${isPlaying ? 'color-fg-accent' : 'color-fg-muted'}`} 
                  onClick={handleTTS}
                  aria-label="Lire le message à voix haute"
                  title="Text-to-Speech"
                >
                  <UnmuteIcon />
                </button>
              </div>
            )}
          </div>
          
          <div className="Box-body">
            <div className="markdown-body f5">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
