import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import Sidebar from '../components/Sidebar'
import ToastProvider from '../components/ToastProvider'
import Topbar from '../components/Topbar'
import { useLocalStorage } from '../hooks/useLocalStorage'

const defaultProfile = {
  name: 'Mishal Series',
  role: 'Student',
  avatar: 'M',
}

export default function AppShell() {
  return (
    <ToastProvider>
      <ShellFrame />
    </ToastProvider>
  )
}

function ShellFrame() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [theme, setTheme] = useLocalStorage('noteai-theme', 'dark')
  const [profile, setProfile] = useLocalStorage('noteai-profile', defaultProfile)
  const safeTheme = theme === 'light' ? 'light' : 'dark'
  const safeProfile = profile && typeof profile === 'object' ? profile : defaultProfile

  useEffect(() => {
    document.documentElement.dataset.theme = safeTheme
    document.documentElement.style.colorScheme = safeTheme
  }, [safeTheme])

  return (
    <div className="min-h-svh bg-[var(--app-bg)] text-[var(--text-main)]">
      <div className="pointer-events-none fixed inset-0 soft-grid opacity-70" />
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={() => setIsSidebarOpen(false)}
        onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
      />

      <div className={`relative min-h-svh transition-[padding] duration-300 ${isSidebarCollapsed ? 'lg:pl-28' : 'lg:pl-72'}`}>
        <Topbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onMenuClick={() => setIsSidebarOpen(true)}
          theme={safeTheme}
          setTheme={setTheme}
          profile={safeProfile}
          setProfile={setProfile}
        />
        <main className="mx-auto max-w-[1480px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">
          <Outlet context={{ searchQuery, theme: safeTheme, setTheme, profile: safeProfile, setProfile }} />
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
