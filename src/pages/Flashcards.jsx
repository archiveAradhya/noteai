import { AnimatePresence, motion } from 'framer-motion'
import { BrainCircuit, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { createStarterNotes } from '../utils/aiGenerator'

export default function Flashcards() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const [flippedCards, setFlippedCards] = useState({})
  const safeNotes = Array.isArray(notes) ? notes : []
  const latestNote = safeNotes[0]
  const cards = latestNote?.sections?.flashcards || []

  function toggleCard(index) {
    setFlippedCards((current) => ({ ...current, [index]: !current[index] }))
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-indigo-200">
            <BrainCircuit className="size-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-indigo-200">Active recall</p>
            <h1 className="mt-1 text-3xl font-semibold text-white">Flashcards</h1>
            <p className="mt-2 text-sm text-slate-400">{latestNote?.title || 'Generate notes to create flashcards.'}</p>
          </div>
        </div>
      </section>

      {cards.length === 0 ? (
        <section className="premium-card rounded-xl p-6 text-sm leading-6 text-slate-400">
          No flashcards yet. Paste or upload readable notes on the dashboard, then generate study material.
        </section>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, index) => {
          const flipped = Boolean(flippedCards[index])

          return (
            <button
              key={card.front}
              type="button"
              onClick={() => toggleCard(index)}
              className="min-h-52 text-left"
              aria-label={`Flashcard ${index + 1}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={flipped ? 'back' : 'front'}
                  initial={{ opacity: 0, rotateX: -12, y: 12 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  exit={{ opacity: 0, rotateX: 12, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="premium-card flex min-h-52 flex-col justify-between rounded-xl p-5"
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>Card {index + 1}</span>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                  </div>
                  <p className="mt-8 text-lg font-semibold leading-7 text-white">
                    {flipped ? card.back : card.front}
                  </p>
                  <p className="mt-8 text-xs text-slate-500">{flipped ? 'Answer' : 'Question'}</p>
                </motion.div>
              </AnimatePresence>
            </button>
          )
        })}
      </section>
    </div>
  )
}
