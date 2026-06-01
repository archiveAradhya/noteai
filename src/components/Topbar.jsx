import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Check, Menu, Moon, Search, Sparkles, Sun, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '../hooks/useToast'

export default function Topbar({
  searchQuery,
  setSearchQuery,
  onMenuClick,
  theme,
  setTheme,
  profile,
  setProfile,
}) {
  const { showToast } = useToast()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [draftProfile, setDraftProfile] = useState(profile)
  const isLight = theme === 'light'

  function toggleTheme() {
    const nextTheme = isLight ? 'dark' : 'light'
    setTheme(nextTheme)
    showToast(`${nextTheme === 'light' ? 'Light' : 'Dark'} mode enabled.`, 'success')
  }

  function saveProfile() {
    const safeName = draftProfile.name?.trim() || 'NoteAI User'
    const safeRole = draftProfile.role?.trim() || 'Student'
    const avatar = safeName.charAt(0).toUpperCase()

    setProfile({ name: safeName, role: safeRole, avatar })
    setIsProfileOpen(false)
    showToast('Profile saved.', 'success')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[var(--topbar-bg)] px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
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
          onClick={toggleTheme}
          className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.045] text-slate-300 transition hover:bg-white/[0.08]"
          aria-label="Toggle theme"
        >
          {isLight ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => showToast('No new notifications.', 'info')}
          className="relative hidden size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.045] text-slate-300 transition hover:bg-white/[0.08] sm:grid"
          aria-label="Notifications"
        >
          <Bell className="size-4" aria-hidden="true" />
          <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-sky-300" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDraftProfile(profile)
              setIsProfileOpen((current) => !current)
            }}
            className="flex size-10 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-slate-700 via-slate-900 to-indigo-950 text-sm font-semibold text-[var(--avatar-text)] shadow-[0_0_30px_rgba(99,102,241,0.18)]"
            aria-label="Profile"
          >
            {profile?.avatar || profile?.name?.charAt(0)?.toUpperCase() || 'M'}
          </button>

          <AnimatePresence>
            {isProfileOpen ? (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-white/10 bg-[var(--panel-bg)] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.38)] backdrop-blur-2xl"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.055] text-[var(--text-strong)]">
                      <UserRound className="size-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Profile</p>
                      <p className="text-xs text-slate-500">Saved locally</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 hover:bg-white/[0.08]"
                    aria-label="Close profile"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <label className="block text-xs font-medium text-slate-500">
                  Name
                  <input
                    value={draftProfile.name || ''}
                    onChange={(event) => setDraftProfile((current) => ({ ...current, name: event.target.value }))}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-sm text-white placeholder:text-slate-600"
                    placeholder="Your name"
                  />
                </label>

                <label className="mt-3 block text-xs font-medium text-slate-500">
                  Role
                  <input
                    value={draftProfile.role || ''}
                    onChange={(event) => setDraftProfile((current) => ({ ...current, role: event.target.value }))}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-sm text-white placeholder:text-slate-600"
                    placeholder="Student"
                  />
                </label>

                <button
                  type="button"
                  onClick={saveProfile}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
                >
                  <Check className="size-4" />
                  Save Profile
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
