import React, { useState, useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import { fetchMessages, sendMessage } from '../lib/api'

export default function MainChat({ conversationId, selectedModel, onConversationCreated }) {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (conversationId) {
      loadMessages()
    } else {
      setMessages([{ id: 1, role: 'ai', content: 'Welcome to G.REG. Your technical context is loaded. How can I assist you today?' }])
    }
  }, [conversationId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    setIsLoading(true)
    try {
      const data = await fetchMessages(conversationId)
      setMessages(data.map(m => ({
        id: m.id,
        role: m.role === 'assistant' ? 'ai' : m.role,
        content: m.contenu,
        model_id: m.model_id
      })))
    } catch (err) {
      console.error("Failed to load messages", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async (text) => {
    if (!selectedModel) {
      alert("Veuillez sélectionner un modèle d'abord.")
      return
    }

    const newUserMsg = { id: Date.now(), role: 'user', content: text }
    setMessages(prev => [...prev, newUserMsg])
    setIsLoading(true)

    try {
      const result = await sendMessage({
        prompt: text,
        model_id: selectedModel,
        conversation_id: conversationId
      })
      
      if (!conversationId && result.conversation_id) {
        onConversationCreated(result.conversation_id)
      }

      setMessages(prev => [...prev, {
        id: result.message_id,
        role: 'ai',
        content: result.text,
        model_id: result.model_used,
        fallback: result.fallback
      }])
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'ai',
        content: `Erreur : ${err.message}`
      }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="d-flex flex-column height-full">
      <div className="flex-1 overflow-auto p-4 p-md-6 d-flex flex-column gap-3">
        <div className="mx-auto width-full" style={{ maxWidth: '800px' }}>
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="color-fg-muted f6 mt-2 ml-4">
              <span className="AnimatedEllipsis">L'IA réfléchit</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className="mt-auto">
        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
      </div>
    </div>
  )
}
