import { AnimatePresence, motion } from 'framer-motion'
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useToast } from '../hooks/useToast'
import { navigationItems } from '../utils/navigation'

function BrandMark({ isCollapsed = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid size-10 place-items-center rounded-lg border border-indigo-300/20 bg-indigo-300/10 shadow-[0_0_34px_rgba(99,102,241,0.3)]">
        <Sparkles className="size-5 text-indigo-200" aria-hidden="true" />
      </div>
      <div className={isCollapsed ? 'sr-only' : ''}>
        <p className="text-base font-semibold text-white">Note AI</p>
        <p className="text-xs text-slate-500">Study OS</p>
      </div>
    </div>
  )
}

function NavItems({ isCollapsed = false, onNavigate }) {
  return (
    <nav className="mt-8 space-y-1.5">
      {navigationItems.map((item) => {
        const Icon = item.icon

        return (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              [
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition duration-200',
                isCollapsed ? 'justify-center' : '',
                isActive
                  ? 'border border-indigo-300/18 bg-white/[0.075] text-white shadow-[0_0_28px_rgba(79,70,229,0.16)]'
                  : 'text-slate-400 hover:bg-white/[0.055] hover:text-slate-100',
              ].join(' ')
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className={isCollapsed ? 'sr-only' : 'truncate'}>{item.name}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

function SidebarContent({ isCollapsed = false, onNavigate, onClose, onToggleCollapse }) {
  const { showToast } = useToast()

  function handleCollapse() {
    onToggleCollapse?.()
    showToast(isCollapsed ? 'Sidebar expanded.' : 'Sidebar collapsed.', 'info')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <BrandMark isCollapsed={isCollapsed} />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/[0.08]"
            aria-label="Close menu"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCollapse}
            className="hidden size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-500 transition hover:bg-white/[0.08] hover:text-slate-200 lg:grid"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="size-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <NavItems isCollapsed={isCollapsed} onNavigate={onNavigate} />

      <div className={isCollapsed ? 'sr-only' : 'mt-auto rounded-lg border border-white/10 bg-white/[0.035] p-4'}>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
          <Bot className="size-4 text-cyan-200" aria-hidden="true" />
          AI workspace
        </div>
        <div className="h-2 rounded-full bg-white/10">
          <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300" />
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">28 notes generated this week</p>
      </div>
    </div>
  )
}

export default function Sidebar({ isOpen, isCollapsed = false, onClose, onToggleCollapse }) {
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-white/10 bg-[var(--sidebar-bg)] px-4 py-5 backdrop-blur-xl transition-[width] duration-300 lg:block ${isCollapsed ? 'w-28' : 'w-72'}`}
      >
        <SidebarContent
          isCollapsed={isCollapsed}
          onToggleCollapse={onToggleCollapse}
        />
      </aside>

      <AnimatePresence>
        {isOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-[min(22rem,88vw)] border-r border-white/10 bg-[var(--drawer-bg)] px-4 py-5 shadow-2xl lg:hidden"
            >
              <SidebarContent onClose={onClose} onNavigate={onClose} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  )
}
