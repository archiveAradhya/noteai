import { NavLink } from 'react-router-dom'
import { navigationItems } from '../utils/navigation'

const mobileItems = navigationItems.slice(0, 5)

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-white/10 bg-[var(--bottomnav-bg)] p-1.5 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5 gap-1">
        {mobileItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.name}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) =>
                [
                  'flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[11px] transition',
                  isActive ? 'bg-white/[0.08] text-white' : 'text-slate-500 hover:text-slate-200',
                ].join(' ')
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="max-w-full truncate px-1">{item.name.replace(' Generator', '').replace('My ', '')}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
