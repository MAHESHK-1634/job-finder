import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { ChatMessage, Conversation, UserRole } from '@/types'
import { dedupeById, firestore, stripUndefined } from '@/lib/firebase'

export async function getConversations(role: UserRole, userId: string): Promise<Conversation[]> {
  if (!userId) return []
  const field = role === 'student' ? 'studentId' : 'employerId'
  const q = query(collection(firestore, 'conversations'), where(field, '==', userId), limit(50))
  const snap = await getDocs(q)
  return dedupeById(snap.docs.map((d) => ({ ...(d.data() as Conversation), id: d.id })))
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  if (!conversationId) return []
  const q = query(
    collection(firestore, 'messages'),
    where('conversationId', '==', conversationId),
    limit(100)
  )
  const snap = await getDocs(q)
  return dedupeById(
    snap.docs.map((d) => ({ ...(d.data() as ChatMessage), id: d.id }))
  ).sort((a, b) => {
    const ca = (a as ChatMessage & { createdAt?: number }).createdAt ?? 0
    const cb = (b as ChatMessage & { createdAt?: number }).createdAt ?? 0
    return ca - cb
  })
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  senderRole: UserRole,
  text: string,
  attachment?: string
): Promise<ChatMessage> {
  const newMsg = stripUndefined({
    conversationId,
    senderId,
    senderRole,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAt: Date.now(),
    attachment,
  })
  const docRef = await addDoc(collection(firestore, 'messages'), newMsg)
  await setDoc(
    doc(firestore, 'conversations', conversationId),
    {
      lastMessage: text,
      lastTimestamp: 'Just now',
      unreadCount: 0,
    },
    { merge: true }
  )
  return { ...newMsg, id: docRef.id } as ChatMessage
}

export async function ensureConversation(conv: Omit<Conversation, 'id'> & { id?: string }): Promise<Conversation> {
  const convId = conv.id ?? `${conv.employerId}_${conv.studentId}`
  const payload = stripUndefined({ ...conv, id: convId })
  await setDoc(doc(firestore, 'conversations', convId), payload, { merge: true })
  return payload as Conversation
}
