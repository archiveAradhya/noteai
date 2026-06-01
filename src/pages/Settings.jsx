import { Database, KeyRound, Moon, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from '../hooks/useToast'
import { createStarterNotes } from '../utils/aiGenerator'

const settings = [
  { label: 'Dark mode default', value: 'Enabled', icon: Moon },
  { label: 'Storage', value: 'Local browser', icon: Database },
  { label: 'Backend route', value: '/api/generate', icon: KeyRound },
  { label: 'Exports', value: 'PDF, Markdown, Copy', icon: ShieldCheck },
]

export default function Settings() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const { showToast } = useToast()
  const safeNotes = Array.isArray(notes) ? notes : []

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-indigo-200">
            <SlidersHorizontal className="size-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-indigo-200">Workspace</p>
            <h1 className="mt-1 text-3xl font-semibold text-white">Settings</h1>
            <p className="mt-2 text-sm text-slate-400">Note AI app preferences and local workspace state.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {settings.map((item) => {
          const Icon = item.icon

          return (
            <div key={item.label} className="premium-card rounded-xl p-5">
              <div className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-sky-200">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <p className="mt-5 text-sm text-slate-500">{item.label}</p>
              <p className="mt-1 font-semibold text-white">{item.value}</p>
            </div>
          )
        })}
      </section>

      <section className="premium-card rounded-xl p-5">
        <h2 className="text-lg font-semibold text-white">History</h2>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-slate-400">{safeNotes.length} generated notes are saved in localStorage.</p>
          <button
            type="button"
            onClick={() => showToast('History retention is enabled in localStorage.', 'success')}
            className="min-h-11 rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            Keep History
          </button>
        </div>
      </section>
    </div>
  )
}
