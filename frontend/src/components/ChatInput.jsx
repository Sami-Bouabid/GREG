import React, { useState, useRef } from 'react'
import { PaperclipIcon, UnmuteIcon, DotFillIcon, PaperAirplaneIcon } from '@primer/octicons-react'

export default function ChatInput({ onSendMessage, disabled }) {
  const [input, setInput] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const textareaRef = useRef(null)
  
  const handleSend = (e) => {
    e?.preventDefault()
    if (input.trim() && !disabled) {
      onSendMessage(input)
      setInput('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }
  
  const handleSTT = () => {
    if (disabled) return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("La reconnaissance vocale n'est pas supportée par votre navigateur.")
      return
    }
    
    if (isRecording) {
      setIsRecording(false)
      return
    }
    
    const recognition = new SpeechRecognition()
    recognition.lang = 'fr-FR'
    recognition.interimResults = false
    
    recognition.onstart = () => setIsRecording(true)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput(prev => prev ? `${prev} ${transcript}` : transcript)
    }
    recognition.onerror = () => setIsRecording(false)
    recognition.onend = () => setIsRecording(false)
    
    recognition.start()
  }

  return (
    <div className="width-full pb-4">
      <div className="mx-auto" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSend}>
          <div className="Box">
            <div className="Box-header color-bg-subtle d-flex flex-justify-between flex-items-center py-2 px-2">
              <div className="d-flex gap-1">
                <button type="button" className="btn-invisible btn-sm color-fg-muted" aria-label="Attacher un fichier" disabled={disabled}>
                  <PaperclipIcon />
                </button>
                <span className="color-fg-muted f6 ml-2 d-flex flex-items-center">Écrire un message</span>
              </div>
              <button 
                type="button"
                className={`btn-invisible btn-sm ${isRecording ? 'color-fg-danger' : 'color-fg-muted'}`} 
                onClick={handleSTT}
                aria-label="Dictée vocale"
                title="Speech-to-Text"
                disabled={disabled}
              >
                {isRecording ? <DotFillIcon /> : <UnmuteIcon />}
              </button>
            </div>
            
            <div className="Box-body p-2 color-bg-default border-bottom-0">
              <textarea 
                ref={textareaRef}
                className="form-control width-full color-bg-default border-0 p-2 f5" 
                placeholder="Laissez un commentaire..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ boxShadow: 'none', resize: 'vertical', minHeight: '80px', maxHeight: '300px' }}
                disabled={disabled}
              />
            </div>

            <div className="Box-footer color-bg-default d-flex flex-justify-between flex-items-center py-2 border-top-0">
              <span className="f6 color-fg-muted">Appuyez sur Entrée pour envoyer, Maj+Entrée pour passer à la ligne.</span>
              <button 
                className="btn btn-primary btn-sm d-flex flex-justify-center flex-items-center p-0" 
                onClick={handleSend}
                disabled={!input.trim() || disabled}
                style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                aria-label="Envoyer"
              >
                <PaperAirplaneIcon />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
