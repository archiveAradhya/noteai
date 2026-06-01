import { motion } from 'framer-motion'
import { Bot, MessageSquareText, SendHorizonal, User } from 'lucide-react'
import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { createStarterNotes } from '../utils/aiGenerator'

export default function ChatNotes() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const safeNotes = Array.isArray(notes) ? notes : []
  const latestNote = safeNotes[0]
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Ready to discuss ${latestNote?.title || 'your notes'}. Ask for a summary, question list, or exam plan.`,
    },
  ])
  const [draft, setDraft] = useState('')

  function sendMessage() {
    const text = draft.trim()
    if (!text) return

    setMessages((current) => [
      ...current,
      { role: 'user', text },
      {
        role: 'assistant',
        text: `For ${latestNote?.title || 'this note'}, focus on ${latestNote?.sections.keyPoints[0] || 'the highest-value concepts'} and test yourself with the saved MCQs.`,
      },
    ])
    setDraft('')
  }

  return (
    <div className="grid min-h-[calc(100svh-9rem)] gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="glass-panel flex min-h-[34rem] flex-col overflow-hidden rounded-2xl">
        <div className="border-b border-white/10 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-indigo-200">
              <MessageSquareText className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-indigo-200">AI Chat</p>
              <h1 className="mt-1 text-3xl font-semibold text-white">Chat with Notes</h1>
              <p className="mt-2 text-sm text-slate-400">{latestNote?.title}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((message, index) => {
            const isUser = message.role === 'user'

            return (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser ? (
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-sky-200">
                    <Bot className="size-4" aria-hidden="true" />
                  </div>
                ) : null}
                <div
                  className={[
                    'max-w-[42rem] rounded-xl border px-4 py-3 text-sm leading-6',
                    isUser
                      ? 'border-indigo-200/25 bg-indigo-300/10 text-indigo-50'
                      : 'border-white/10 bg-white/[0.045] text-slate-300',
                  ].join(' ')}
                >
                  {message.text}
                </div>
                {isUser ? (
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-200">
                    <User className="size-4" aria-hidden="true" />
                  </div>
                ) : null}
              </motion.div>
            )
          })}
        </div>

        <div className="border-t border-white/10 p-4 sm:p-5">
          <div className="flex gap-2 rounded-xl border border-white/10 bg-black/20 p-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') sendMessage()
              }}
              placeholder="Ask about your generated notes"
              className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-slate-600"
            />
            <button
              type="button"
              onClick={sendMessage}
              className="grid size-11 place-items-center rounded-lg bg-white text-slate-950 transition hover:bg-slate-200"
              aria-label="Send message"
            >
              <SendHorizonal className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <aside className="premium-card rounded-xl p-5">
        <h2 className="text-base font-semibold text-white">Context</h2>
        <div className="mt-4 space-y-3">
          {latestNote?.sections.keyPoints.slice(0, 5).map((point) => (
            <div key={point} className="rounded-lg border border-white/10 bg-white/[0.035] p-3 text-sm leading-6 text-slate-400">
              {point}
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}
