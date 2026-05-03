import React, { useState, useRef } from 'react'
import { PaperclipIcon, UnmuteIcon, PaperAirplaneIcon, DotFillIcon } from '@primer/octicons-react'

export default function ChatInput({ onSendMessage }) {
  const [input, setInput] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  
  const handleSend = (e) => {
    e?.preventDefault()
    if (input.trim()) {
      onSendMessage(input)
      setInput('')
    }
  }
  
  const handleSTT = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("La reconnaissance vocale n'est pas supportée par votre navigateur.")
      return
    }
    
    if (isRecording) {
      // In a real app we'd need a reference to the active recognition instance to stop it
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
    <div className="width-full p-3 pt-0">
      <div className="mx-auto" style={{ maxWidth: '800px' }}>
        <div className="color-bg-overlay border color-border-default rounded-3 p-2 d-flex flex-items-center gap-2 mb-2" style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
          <button className="btn-octicon p-2 color-fg-muted" aria-label="Attacher un fichier">
            <PaperclipIcon />
          </button>
          
          <form onSubmit={handleSend} className="flex-1 d-flex">
            <input 
              type="text" 
              className="form-control input-block border-0 color-bg-transparent flex-1 f5 px-2" 
              placeholder="Envoyer un message à G.REG..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ boxShadow: 'none' }}
            />
          </form>
          
          <div className="d-flex flex-items-center gap-2">
            <button 
              className={`btn-octicon p-2 ${isRecording ? 'color-fg-danger' : 'color-fg-muted'}`} 
              onClick={handleSTT}
              aria-label="Dictée vocale"
              title="Speech-to-Text"
            >
              {isRecording ? <DotFillIcon /> : <UnmuteIcon />}
            </button>
            <div className="border-left color-border-default" style={{ height: '24px' }}></div>
            <button 
              className="btn btn-primary d-flex flex-justify-center flex-items-center circle p-0" 
              onClick={handleSend}
              disabled={!input.trim()}
              style={{ width: '32px', height: '32px' }}
            >
              <PaperAirplaneIcon />
            </button>
          </div>
        </div>
        
        <div className="d-flex flex-justify-between flex-items-center px-2 mt-1">
          <div className="d-flex flex-items-center gap-3">
            <span className="f6 color-fg-muted text-bold text-uppercase mr-3" style={{ fontSize: '10px' }}>Token Count: 42k/128k</span>
            <span className="f6 color-fg-muted text-bold text-uppercase" style={{ fontSize: '10px' }}>Temp: 0.7</span>
          </div>
          <span className="f6 color-fg-muted text-bold text-uppercase" style={{ fontSize: '10px' }}>Obsidian Architect v2.4 Ent</span>
        </div>
      </div>
    </div>
  )
}
