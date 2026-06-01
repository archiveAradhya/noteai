import { motion } from 'framer-motion'
import { Bot, LoaderCircle, MessageSquareText, Mic2, MicOff, SendHorizonal, User } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { speechRecognitionSupportMessage, useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useToast } from '../hooks/useToast'
import {
  answerQuestionFromNotes,
  createStarterNotes,
  emptyNotesMessage,
  extractKeywords,
  getNoteSourceText,
  hasUsableNotes,
} from '../utils/aiGenerator'

export default function ChatNotes() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const [draftNotes] = useLocalStorage('noteai-draft', '')
  const safeNotes = Array.isArray(notes) ? notes : []
  const latestNote = safeNotes[0]
  const sourceText = useMemo(() => getNoteSourceText(latestNote) || draftNotes, [draftNotes, latestNote])
  const hasNotes = hasUsableNotes(sourceText)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I’m ready to help you with your notes. What do you want to study?',
    },
  ])
  const [draft, setDraft] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const { showToast } = useToast()
  const { isListening, startListening, stopListening } = useSpeechRecognition({
    onResult: (transcript) => {
      setDraft((current) => `${current.trim() ? `${current.trim()} ` : ''}${transcript}`)
      showToast('Voice transcript added to chat.', 'success')
    },
    onError: (message) => showToast(message, 'error'),
  })

  function sendMessage() {
    const text = draft.trim()
    if (!text || isThinking) return

    setMessages((current) => [...current, { role: 'user', text }])
    setDraft('')
    setIsThinking(true)

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: answerQuestionFromNotes(text, sourceText),
        },
      ])
      setIsThinking(false)
    }, 350)
  }

  function handleVoiceInput() {
    if (isListening) {
      stopListening()
      showToast('Voice input stopped.', 'info')
      return
    }

    const unsupportedMessage = speechRecognitionSupportMessage()
    if (unsupportedMessage) {
      showToast(unsupportedMessage, 'error')
      return
    }

    startListening()
    showToast('Listening for chat input…', 'info')
  }

  const keywords = extractKeywords(sourceText, 5)

  return (
    <div className="grid min-h-[calc(100svh-9rem)] min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="glass-panel flex min-h-[34rem] min-w-0 flex-col overflow-hidden rounded-2xl">
        <div className="border-b border-white/10 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-indigo-200">
              <MessageSquareText className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-indigo-200">AI Chat</p>
              <h1 className="mt-1 text-3xl font-semibold text-white">Chat with Notes</h1>
              <p className="mt-2 text-sm text-slate-400">{latestNote?.title || (hasNotes ? 'Draft notes ready' : emptyNotesMessage)}</p>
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
                      ? 'border-indigo-200/25 bg-indigo-300/10 text-[var(--text-strong)]'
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
          {isThinking ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <LoaderCircle className="size-4 animate-spin" />
              Reading your question against the notes…
            </div>
          ) : null}
        </div>

        <div className="border-t border-white/10 p-4 sm:p-5">
          <div className="flex gap-2 rounded-xl border border-white/10 bg-black/20 p-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') sendMessage()
              }}
              placeholder="Ask one specific question"
              className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-slate-600"
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              className={[
                'grid size-11 place-items-center rounded-lg border transition',
                isListening
                  ? 'border-rose-200/35 bg-rose-300/10 text-rose-100'
                  : 'border-white/10 bg-white/[0.045] text-slate-200 hover:bg-white/[0.08]',
              ].join(' ')}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            >
              {isListening ? <MicOff className="size-4" /> : <Mic2 className="size-4" />}
            </button>
            <button
              type="button"
              onClick={sendMessage}
              disabled={isThinking}
              className="grid size-11 place-items-center rounded-lg bg-white text-slate-950 transition hover:bg-slate-200 disabled:opacity-60"
              aria-label="Send message"
            >
              {isThinking ? <LoaderCircle className="size-4 animate-spin" /> : <SendHorizonal className="size-4" />}
            </button>
          </div>
        </div>
      </section>

      <aside className="premium-card rounded-xl p-5">
        <h2 className="text-base font-semibold text-white">Context</h2>
        {hasNotes ? (
          <div className="mt-4 space-y-3">
            {keywords.map((keyword) => (
              <div key={keyword} className="rounded-lg border border-white/10 bg-white/[0.035] p-3 text-sm leading-6 text-slate-400">
                {keyword}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-slate-400">{emptyNotesMessage}</p>
        )}
      </aside>
    </div>
  )
}
