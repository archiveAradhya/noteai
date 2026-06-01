import { Database, KeyRound, Moon, ShieldCheck, SlidersHorizontal, Sun, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from '../hooks/useToast'
import { createStarterNotes } from '../utils/aiGenerator'

export default function Settings() {
  const { theme, setTheme, profile, setProfile } = useOutletContext()
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const { showToast } = useToast()
  const safeNotes = Array.isArray(notes) ? notes : []
  const [draftProfile, setDraftProfile] = useState(profile)
  const isLight = theme === 'light'

  const settings = [
    { label: 'Theme', value: isLight ? 'Light' : 'Dark', icon: isLight ? Sun : Moon },
    { label: 'Storage', value: 'Local browser', icon: Database },
    { label: 'Backend route', value: '/api/generate', icon: KeyRound },
    { label: 'Exports', value: 'PDF, Markdown, Copy', icon: ShieldCheck },
  ]

  function toggleTheme() {
    const nextTheme = isLight ? 'dark' : 'light'
    setTheme(nextTheme)
    showToast(`${nextTheme === 'light' ? 'Light' : 'Dark'} mode enabled.`, 'success')
  }

  function saveProfile() {
    const safeName = draftProfile?.name?.trim() || 'NoteAI User'
    const safeRole = draftProfile?.role?.trim() || 'Student'
    setProfile({ name: safeName, role: safeRole, avatar: safeName.charAt(0).toUpperCase() })
    showToast('Profile saved.', 'success')
  }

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

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)]">
        <div className="premium-card rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-indigo-200">
              <UserRound className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Profile</h2>
              <p className="text-sm text-slate-500">Stored on this device.</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-500">
              Name
              <input
                value={draftProfile?.name || ''}
                onChange={(event) => setDraftProfile((current) => ({ ...current, name: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-sm text-white placeholder:text-slate-600"
                placeholder="Your name"
              />
            </label>

            <label className="block text-xs font-medium text-slate-500">
              Role
              <input
                value={draftProfile?.role || ''}
                onChange={(event) => setDraftProfile((current) => ({ ...current, role: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-sm text-white placeholder:text-slate-600"
                placeholder="Student"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={saveProfile}
            className="mt-5 min-h-11 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            Save Profile
          </button>
        </div>

        <div className="premium-card rounded-xl p-5">
          <h2 className="text-lg font-semibold text-white">Appearance</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">Theme changes apply globally and persist after reload.</p>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            {isLight ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
            Switch to {isLight ? 'Dark' : 'Light'} Mode
          </button>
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
