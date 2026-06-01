import { motion } from 'framer-motion'
import { FileText, Search, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { createStarterNotes, formatDate } from '../utils/aiGenerator'

export default function MyNotes() {
  const { searchQuery } = useOutletContext()
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const safeNotes = useMemo(() => (Array.isArray(notes) ? notes : []), [notes])

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return safeNotes
    return safeNotes.filter((note) => `${note.title || ''} ${note.source || ''} ${note.mode || ''}`.toLowerCase().includes(query))
  }, [safeNotes, searchQuery])

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-indigo-200">Library</p>
            <h1 className="mt-1 text-3xl font-semibold text-white">My Notes</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Saved generations, source files, exam modes, and revision outputs.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-400">
            <Search className="size-4" aria-hidden="true" />
            {filteredNotes.length} notes
          </div>
        </div>
      </section>

      {filteredNotes.length === 0 ? (
        <section className="premium-card rounded-xl p-6 text-sm leading-6 text-slate-400">
          No saved notes yet. Paste or upload notes on the dashboard, then generate study material.
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {filteredNotes.map((note, index) => {
          const summary = note.sections?.summary?.[0] || note.rawText || 'Generated note'

          return (
            <motion.article
              key={note.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="premium-card rounded-xl p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-indigo-200">
                    <FileText className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-white">{note.title || 'Untitled notes'}</h2>
                    <p className="mt-1 text-sm text-slate-500">{note.source || 'Lecture input'}</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                  {note.mode || 'Detailed Notes'}
                </span>
              </div>

              <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-400">{summary}</p>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-2 py-3">
                  <p className="text-white">{note.stats?.readingTime || '5 min'}</p>
                  Read
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-2 py-3">
                  <p className="text-white">{note.stats?.flashcards || 0}</p>
                  Cards
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-2 py-3">
                  <p className="text-white">{note.stats?.confidence || 'Ready'}</p>
                  Score
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                <Sparkles className="size-3.5 text-sky-200" aria-hidden="true" />
                {note.createdAt ? formatDate(note.createdAt) : 'Saved locally'}
              </div>
            </motion.article>
          )
        })}
      </section>
    </div>
  )
}
