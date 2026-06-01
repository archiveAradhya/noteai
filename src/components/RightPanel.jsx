import { motion } from 'framer-motion'
import { Check, Copy, Download, FileDown, Layers3 } from 'lucide-react'
import { formatDate } from '../utils/aiGenerator'

const modes = ['Short Notes', 'Detailed Notes', 'Exam Mode']

export default function RightPanel({
  mode,
  setMode,
  currentNote,
  recentNotes,
  searchQuery,
  copied,
  onCopy,
  onExportMarkdown,
  onExportPDF,
}) {
  const filteredNotes = recentNotes.filter((note) => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true
    return `${note.title || ''} ${note.source || ''} ${note.mode || ''}`.toLowerCase().includes(query)
  })

  return (
    <aside className="min-w-0 space-y-4">
      <section className="premium-card rounded-xl p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-indigo-200">
            <Layers3 className="size-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">AI Mode</h2>
            <p className="text-xs text-slate-500">Output depth</p>
          </div>
        </div>

        <div className="grid gap-2">
          {modes.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={[
                'flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition',
                mode === item
                  ? 'border-indigo-200/30 bg-indigo-300/10 text-white shadow-[0_0_32px_rgba(99,102,241,0.12)]'
                  : 'border-white/10 bg-white/[0.035] text-slate-400 hover:bg-white/[0.06] hover:text-slate-100',
              ].join(' ')}
            >
              <span>{item}</span>
              {mode === item ? <Check className="size-4 text-indigo-200" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="premium-card rounded-xl p-4">
        <h2 className="text-base font-semibold text-white">Export</h2>
        <div className="mt-4 grid min-w-0 grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onExportPDF}
            disabled={!currentNote}
            className="grid min-h-16 min-w-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-xs text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-40"
          >
            <FileDown className="mb-1 size-4" aria-hidden="true" />
            PDF
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={!currentNote}
            className="grid min-h-16 min-w-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-xs text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-40"
          >
            <Download className="mb-1 size-4" aria-hidden="true" />
            Markdown
          </button>
          <button
            type="button"
            onClick={onCopy}
            disabled={!currentNote}
            className="grid min-h-16 min-w-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-xs text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-40"
          >
            {copied ? <Check className="mb-1 size-4 text-emerald-300" /> : <Copy className="mb-1 size-4" />}
            Copy
          </button>
        </div>
      </section>

      <section className="premium-card rounded-xl p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Notes</h2>
            <p className="text-xs text-slate-500">Local history</p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-400">
            {filteredNotes.length}
          </span>
        </div>

        <div className="space-y-2">
          {filteredNotes.slice(0, 6).map((note, index) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="rounded-lg border border-white/10 bg-white/[0.035] p-3 transition hover:bg-white/[0.06]"
            >
              <p className="truncate text-sm font-medium text-white">{note.title || 'Untitled notes'}</p>
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="truncate">{note.mode || 'Detailed Notes'}</span>
                <span>{note.createdAt ? formatDate(note.createdAt) : 'Saved'}</span>
              </div>
            </motion.div>
          ))}
          {filteredNotes.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-white/[0.035] p-4 text-sm text-slate-500">
              No matching notes.
            </div>
          ) : null}
        </div>
      </section>
    </aside>
  )
}
