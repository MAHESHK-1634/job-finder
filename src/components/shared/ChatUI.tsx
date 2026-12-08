import { FormEvent, useState } from 'react'
import { ArrowLeft, Paperclip, Search, Send } from 'lucide-react'
import { ChatMessage, Conversation, UserRole } from '@/types'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from './EmptyState'
import { cn } from '@/lib/utils'

export function ChatUI({
  conversations,
  selectedId,
  messages,
  viewerRole,
  onSelectConversation,
  onSendMessage,
}: {
  conversations: Conversation[]
  selectedId: string
  messages: ChatMessage[]
  viewerRole: UserRole
  onSelectConversation: (id: string) => void
  onSendMessage: (text: string, attachment?: string) => void
}) {
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [attachment, setAttachment] = useState<string | undefined>()
  const [mobileShowThread, setMobileShowThread] = useState(false)

  const filtered = conversations.filter((c) => {
    const peer = viewerRole === 'student' ? c.employerName : c.studentName
    return (
      peer.toLowerCase().includes(search.toLowerCase()) ||
      c.jobTitle.toLowerCase().includes(search.toLowerCase())
    )
  })

  const activeConv = conversations.find((c) => c.id === selectedId) ?? filtered[0]

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim() && !attachment) return
    onSendMessage(draft.trim() || `Shared ${attachment}`, attachment)
    setDraft('')
    setAttachment(undefined)
  }

  return (
    <div className="grid min-h-[520px] overflow-hidden rounded-card border border-border bg-surface shadow-card lg:grid-cols-[320px_1fr]">
      {/* Left: Conversations List (hidden on mobile when thread is open) */}
      <div
        className={cn(
          'flex flex-col border-border lg:border-r',
          mobileShowThread ? 'hidden lg:flex' : 'flex'
        )}
      >
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex-1 divide-y divide-border overflow-y-auto max-h-[460px]">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-text-muted">
              No matching conversations
            </div>
          ) : (
            filtered.map((conv) => {
              const peerName = viewerRole === 'student' ? conv.employerName : conv.studentName
              const peerAvatar = viewerRole === 'student' ? conv.employerLogo : conv.studentAvatar
              const active = conv.id === activeConv?.id
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    onSelectConversation(conv.id)
                    setMobileShowThread(true)
                  }}
                  className={cn(
                    'flex w-full items-start gap-3 p-4 text-left transition-colors min-h-[72px]',
                    active
                      ? 'bg-teal-500/10 border-l-4 border-l-teal-500'
                      : 'hover:bg-surface-elevated'
                  )}
                >
                  <Avatar src={peerAvatar} alt={peerName} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-heading text-sm font-bold text-text-main">
                        {peerName}
                      </p>
                      <span className="shrink-0 text-[11px] text-text-muted">
                        {conv.lastTimestamp}
                      </span>
                    </div>
                    <p className="truncate text-xs font-medium text-teal-600 dark:text-teal-300">
                      {conv.jobTitle}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-text-muted">{conv.lastMessage}</p>
                      {conv.unreadCount > 0 && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-500 px-1.5 text-[10px] font-bold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Right: Message Thread (hidden on mobile until conversation tapped) */}
      <div className={cn('flex-col bg-surface-elevated/40', mobileShowThread ? 'flex' : 'hidden lg:flex')}>
        {!activeConv ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              title="Select a conversation"
              description="Choose an employer or student thread on the left to coordinate shift timings."
            />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3.5 sm:px-5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMobileShowThread(false)}
                className="lg:hidden px-2"
                aria-label="Back to conversations"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Avatar
                src={viewerRole === 'student' ? activeConv.employerLogo : activeConv.studentAvatar}
                alt={viewerRole === 'student' ? activeConv.employerName : activeConv.studentName}
              />
              <div className="min-w-0">
                <h4 className="truncate font-heading text-sm font-bold text-text-main">
                  {viewerRole === 'student' ? activeConv.employerName : activeConv.studentName}
                </h4>
                <p className="truncate text-xs text-text-muted">{activeConv.jobTitle}</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5 max-h-[380px]">
              {messages.map((msg) => {
                const isMine = msg.senderRole === viewerRole
                return (
                  <div
                    key={msg.id}
                    className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-soft',
                        isMine
                          ? 'rounded-br-sm bg-navy text-white dark:bg-teal-500 dark:text-navy-900'
                          : 'rounded-bl-sm border border-border bg-surface text-text-main'
                      )}
                    >
                      <p>{msg.text}</p>
                      {msg.attachment && (
                        <p className="mt-1.5 rounded-lg bg-black/10 px-2.5 py-1 text-xs">
                          <Paperclip className="mr-1 inline h-3 w-3" />
                          {msg.attachment}
                        </p>
                      )}
                    </div>
                    <span className="mt-1 text-[10px] text-text-muted">{msg.timestamp}</span>
                  </div>
                )
              })}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-border bg-surface p-3.5">
              {attachment && (
                <div className="mb-2 flex items-center justify-between rounded-lg bg-teal-500/10 px-3 py-1.5 text-xs text-teal-700 dark:text-teal-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Paperclip className="h-3.5 w-3.5" />
                    Attached: {attachment}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachment(undefined)}
                    className="font-semibold hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <label
                  title="Attach file"
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-border text-text-muted hover:bg-surface-elevated hover:text-text-main"
                >
                  <Paperclip className="h-4 w-4" />
                  <input
                    type="file"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setAttachment(file.name)
                    }}
                  />
                </label>
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1"
                />
                <Button type="submit" variant="accent" size="icon" aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
