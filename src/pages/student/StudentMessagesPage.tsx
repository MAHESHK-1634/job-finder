import { useEffect, useState } from 'react'
import { ChatUI } from '@/components/shared/ChatUI'
import { getConversations, getMessages, sendMessage } from '@/services/messageService'
import { useApp } from '@/context/AppContext'
import { ChatMessage, Conversation } from '@/types'

export function StudentMessagesPage() {
  const { user } = useApp()
  const studentId = user?.role === 'student' ? user.id : ''
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])

  useEffect(() => {
    if (!studentId) return
    getConversations('student', studentId).then((list) => {
      setConversations(list)
      if (list[0]) setSelectedId(list[0].id)
    })
  }, [studentId])

  useEffect(() => {
    if (!selectedId) return
    getMessages(selectedId).then(setMessages)
  }, [selectedId])

  const handleSend = async (text: string, attachment?: string) => {
    if (!selectedId) return
    const created = await sendMessage(selectedId, studentId, 'student', text, attachment)
    setMessages((prev) => [...prev, created])
    getConversations('student', studentId).then(setConversations)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Messages
        </h1>
        <p className="text-sm text-text-muted">
          Coordinate shift timings and orientation details directly with local employers.
        </p>
      </div>

      <ChatUI
        conversations={conversations}
        selectedId={selectedId}
        messages={messages}
        viewerRole="student"
        onSelectConversation={setSelectedId}
        onSendMessage={handleSend}
      />
    </div>
  )
}
