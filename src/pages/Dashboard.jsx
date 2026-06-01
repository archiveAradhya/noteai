import { AnimatePresence, motion } from 'framer-motion'
import { LoaderCircle, WandSparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import FeatureRail from '../components/FeatureRail'
import GeneratorPanel from '../components/GeneratorPanel'
import LoadingPulse from '../components/LoadingPulse'
import OutputSection from '../components/OutputSection'
import RightPanel from '../components/RightPanel'
import { useLocalStorage } from '../hooks/useLocalStorage'
import {
  createStarterNotes,
  defaultLecture,
  formatNoteAsMarkdown,
  generateAiNotes,
} from '../utils/aiGenerator'

function downloadFile(fileName, content, type = 'text/markdown') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

export default function Dashboard() {
  const { searchQuery } = useOutletContext()
  const [notes, setNotes] = useLocalStorage('noteai-history', createStarterNotes)
  const [input, setInput] = useState(defaultLecture)
  const [fileName, setFileName] = useState('')
  const [mode, setMode] = useState('Detailed Notes')
  const [isLoading, setIsLoading] = useState(false)
  const [voiceActive, setVoiceActive] = useState(false)
  const [copied, setCopied] = useState(false)
  const currentNote = notes[0]

  const recentNotes = useMemo(() => notes.slice(0, 8), [notes])

  async function handleGenerate() {
    if (isLoading) return

    setIsLoading(true)
    setCopied(false)

    const payload = {
      input: input.trim() || defaultLecture,
      mode,
      sourceName: fileName || 'Typed lecture notes',
    }

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error('Generation route unavailable')

      const data = await response.json()
      const nextNote = data.note || generateAiNotes(payload)
      setNotes((current) => [nextNote, ...current].slice(0, 20))
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 900))
      const nextNote = generateAiNotes(payload)
      setNotes((current) => [nextNote, ...current].slice(0, 20))
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCopy() {
    if (!currentNote) return
    const markdown = formatNoteAsMarkdown(currentNote)
    await navigator.clipboard.writeText(markdown)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  function handleExportMarkdown() {
    if (!currentNote) return
    downloadFile(`${currentNote.title.replace(/\s+/g, '-').toLowerCase()}.md`, formatNoteAsMarkdown(currentNote))
  }

  function handleExportPDF() {
    if (!currentNote) return
    window.print()
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-6">
        <GeneratorPanel
          input={input}
          setInput={setInput}
          fileName={fileName}
          setFileName={setFileName}
          isLoading={isLoading}
          onGenerate={handleGenerate}
          voiceActive={voiceActive}
          setVoiceActive={setVoiceActive}
        />

        <FeatureRail />

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <LoadingPulse />
            </motion.div>
          ) : (
            <motion.div
              key={currentNote?.id || 'empty'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <OutputSection note={currentNote} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RightPanel
        mode={mode}
        setMode={setMode}
        currentNote={currentNote}
        recentNotes={recentNotes}
        searchQuery={searchQuery}
        copied={copied}
        onCopy={handleCopy}
        onExportMarkdown={handleExportMarkdown}
        onExportPDF={handleExportPDF}
      />

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={handleGenerate}
        disabled={isLoading}
        className="fixed inset-x-4 bottom-24 z-20 inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_18px_60px_rgba(56,189,248,0.26)] md:hidden"
      >
        {isLoading ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <WandSparkles className="size-4" aria-hidden="true" />
        )}
        Generate Notes
      </motion.button>
    </div>
  )
}
