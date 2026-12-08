import { useEffect, useState } from 'react'
import { ChatUI } from '@/components/shared/ChatUI'
import { getConversations, getMessages, sendMessage } from '@/services/messageService'
import { useApp } from '@/context/AppContext'
import { ChatMessage, Conversation } from '@/types'

export function EmployerMessagesPage() {
  const { user } = useApp()
  const employerId = user?.role === 'employer' ? user.id : ''
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])

  useEffect(() => {
    if (!employerId) return
    getConversations('employer', employerId).then((list) => {
      setConversations(list)
      if (list[0]) setSelectedId(list[0].id)
    })
  }, [employerId])

  useEffect(() => {
    if (!selectedId) return
    getMessages(selectedId).then(setMessages)
  }, [selectedId])

  const handleSend = async (text: string, attachment?: string) => {
    if (!selectedId) return
    const created = await sendMessage(selectedId, employerId, 'employer', text, attachment)
    setMessages((prev) => [...prev, created])
    getConversations('employer', employerId).then(setConversations)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Messages with Students
        </h1>
        <p className="text-sm text-text-muted">
          Confirm shift timings, orientation dates, and address instructions.
        </p>
      </div>

      <ChatUI
        conversations={conversations}
        selectedId={selectedId}
        messages={messages}
        viewerRole="employer"
        onSelectConversation={setSelectedId}
        onSendMessage={handleSend}
      />
    </div>
  )
}
