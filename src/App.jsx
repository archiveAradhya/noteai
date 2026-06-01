import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './layouts/AppShell'
import ChatNotes from './pages/ChatNotes'
import Dashboard from './pages/Dashboard'
import Flashcards from './pages/Flashcards'
import MyNotes from './pages/MyNotes'
import QuizGenerator from './pages/QuizGenerator'
import Settings from './pages/Settings'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="notes" element={<MyNotes />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="quiz" element={<QuizGenerator />} />
          <Route path="chat" element={<ChatNotes />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
