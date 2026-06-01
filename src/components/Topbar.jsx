import { Bell, Menu, Search, Sparkles } from 'lucide-react'
import { useToast } from '../hooks/useToast'

export default function Topbar({ searchQuery, setSearchQuery, onMenuClick }) {
  const { showToast } = useToast()

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#05070d]/[0.72] px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1480px] items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.045] text-slate-200 transition hover:bg-white/[0.08] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition focus-within:border-indigo-200/35 focus-within:bg-white/[0.07]">
          <Search className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search notes, flashcards, questions"
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-slate-600"
            aria-label="Search notes"
          />
          <div className="hidden items-center gap-1 rounded-md border border-white/10 bg-black/20 px-2 py-1 text-[11px] text-slate-500 sm:flex">
            <Sparkles className="size-3 text-sky-200" aria-hidden="true" />
            AI
          </div>
        </div>

        <button
          type="button"
          onClick={() => showToast('No new notifications.', 'info')}
          className="relative hidden size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.045] text-slate-300 transition hover:bg-white/[0.08] sm:grid"
          aria-label="Notifications"
        >
          <Bell className="size-4" aria-hidden="true" />
          <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-sky-300" />
        </button>

        <button
          type="button"
          onClick={() => showToast('Profile controls are ready for account settings.', 'info')}
          className="hidden size-10 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-slate-700 via-slate-900 to-indigo-950 text-sm font-semibold text-white shadow-[0_0_30px_rgba(99,102,241,0.18)] sm:flex"
          aria-label="Profile"
        >
          M
        </button>
      </div>
    </header>
  )
}
