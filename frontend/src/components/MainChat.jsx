import React, { useState } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'

export default function MainChat() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', content: 'Welcome to the Hub. Your technical context is loaded and API nodes are active. How can I assist with your infrastructure design or model fine-tuning today?' }
  ])

  const handleSendMessage = (text) => {
    const newUserMsg = { id: Date.now(), role: 'user', content: text }
    setMessages(prev => [...prev, newUserMsg])
    
    // Simulate AI response
    setTimeout(() => {
      const aiResponse = { 
        id: Date.now() + 1, 
        role: 'ai', 
        content: `Ceci est une réponse simulée à votre message : "${text}". L'intégration avec le backend n'est pas encore implémentée.` 
      }
      setMessages(prev => [...prev, aiResponse])
    }, 1000)
  }

  return (
    <div className="d-flex flex-column height-full">
      <div className="flex-1 overflow-auto p-4 p-md-6 d-flex flex-column gap-3">
        <div className="mx-auto width-full" style={{ maxWidth: '800px' }}>
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
        </div>
      </div>
      
      <div className="mt-auto">
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  )
}
