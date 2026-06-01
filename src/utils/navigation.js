import {
  BrainCircuit,
  FileQuestion,
  LayoutDashboard,
  MessageSquareText,
  NotebookTabs,
  Settings,
} from 'lucide-react'

export const navigationItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'My Notes', href: '/notes', icon: NotebookTabs },
  { name: 'Flashcards', href: '/flashcards', icon: BrainCircuit },
  { name: 'Quiz Generator', href: '/quiz', icon: FileQuestion },
  { name: 'AI Chat', href: '/chat', icon: MessageSquareText },
  { name: 'Settings', href: '/settings', icon: Settings },
]
