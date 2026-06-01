import { AnimatePresence, motion } from 'framer-motion'
import { LoaderCircle, WandSparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import FeatureRail from '../components/FeatureRail'
import GeneratorPanel from '../components/GeneratorPanel'
import LoadingPulse from '../components/LoadingPulse'
import OutputSection from '../components/OutputSection'
import RightPanel from '../components/RightPanel'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from '../hooks/useToast'
import { downloadNotePdf, downloadNoteText } from '../utils/downloads'
import {
  createStarterNotes,
  defaultLecture,
  emptyNotesMessage,
  formatNoteAsMarkdown,
  generateAiNotes,
  hasUsableNotes,
} from '../utils/aiGenerator'

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.setAttribute('readonly', '')
  textArea.style.position = 'fixed'
  textArea.style.left = '-9999px'
  document.body.appendChild(textArea)
  textArea.select()
  const didCopy = document.execCommand('copy')
  document.body.removeChild(textArea)

  if (!didCopy) {
    throw new Error('Copy command failed')
  }
}

export default function Dashboard() {
  const { searchQuery } = useOutletContext()
  const [notes, setNotes] = useLocalStorage('noteai-history', createStarterNotes)
  const [input, setInput] = useLocalStorage('noteai-draft', defaultLecture)
  const [fileName, setFileName] = useState('')
  const [mode, setMode] = useState('Detailed Notes')
  const [isLoading, setIsLoading] = useState(false)
  const [voiceActive, setVoiceActive] = useState(false)
  const [copied, setCopied] = useState(false)
  const { showToast } = useToast()
  const safeNotes = useMemo(() => (Array.isArray(notes) ? notes : []), [notes])
  const currentNote = safeNotes[0]

  const recentNotes = useMemo(() => safeNotes.slice(0, 8), [safeNotes])

  useEffect(() => {
    if (!Array.isArray(notes)) {
      setNotes(createStarterNotes())
      showToast('Recovered note history storage.', 'info')
    }
  }, [notes, setNotes, showToast])

  async function handleGenerate() {
    if (isLoading) return

    setIsLoading(true)
    setCopied(false)

    const payload = {
      input: input.trim(),
      mode,
      sourceName: fileName || 'Typed lecture notes',
    }

    if (!hasUsableNotes(payload.input)) {
      setIsLoading(false)
      showToast(emptyNotesMessage, 'error')
      return
    }

    await new Promise((resolve) => window.setTimeout(resolve, 650))
    const nextNote = generateAiNotes(payload)
    if (!nextNote) {
      setIsLoading(false)
      showToast(emptyNotesMessage, 'error')
      return
    }

    setNotes((current) => [nextNote, ...(Array.isArray(current) ? current : [])].slice(0, 20))
    showToast(`${mode} generated and saved to history.`, 'success')
    setIsLoading(false)
  }

  async function handleCopy() {
    if (!currentNote) {
      showToast('Generate notes before copying.', 'error')
      return
    }

    const markdown = formatNoteAsMarkdown(currentNote)

    try {
      await copyTextToClipboard(markdown)
      setCopied(true)
      showToast('Generated notes copied to clipboard.', 'success')
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      showToast('Copy failed. Try selecting the note text manually.', 'error')
    }
  }

  function handleExportMarkdown() {
    if (!currentNote) {
      showToast('Generate notes before exporting.', 'error')
      return
    }

    downloadNoteText(currentNote, 'noteai-summary.txt')
    showToast('Notes downloaded as noteai-summary.txt.', 'success')
  }

  function handleExportPDF() {
    if (!currentNote) {
      showToast('Generate notes before exporting.', 'error')
      return
    }

    const didOpen = downloadNotePdf(currentNote)
    showToast(didOpen ? 'Opening notes-only PDF print view.' : 'Popup blocked. Allow popups to export PDF.', didOpen ? 'info' : 'error')
  }

  function handleModeChange(nextMode) {
    setMode(nextMode)
    showToast(`${nextMode} selected.`, 'info')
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
        setMode={handleModeChange}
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
