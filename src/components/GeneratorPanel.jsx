import { motion } from 'framer-motion'
import { FileText, LoaderCircle, Mic2, MicOff, Sparkles, UploadCloud, WandSparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { speechRecognitionSupportMessage, useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useToast } from '../hooks/useToast'
import { defaultLecture } from '../utils/aiGenerator'

export default function GeneratorPanel({
  input,
  setInput,
  fileName,
  setFileName,
  isLoading,
  onGenerate,
  voiceActive,
  setVoiceActive,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [isReadingFile, setIsReadingFile] = useState(false)
  const fileInputRef = useRef(null)
  const { showToast } = useToast()
  const { isListening, startListening, stopListening } = useSpeechRecognition({
    onResult: (transcript) => {
      setInput((current) => `${current.trim() ? `${current.trim()}\n\n` : ''}${transcript}`)
      showToast('Voice transcript added to notes.', 'success')
    },
    onError: (message) => showToast(message, 'error'),
  })

  useEffect(() => {
    setVoiceActive(isListening)
  }, [isListening, setVoiceActive])

  async function handleFile(file) {
    if (!file) return

    setFileName(file.name)
    setIsReadingFile(true)

    const isReadableText =
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.md')
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

    try {
      if (isPdf) {
        const { extractPdfText } = await import('../utils/pdfReader')
        const extractedText = await extractPdfText(file)

        if (!extractedText) {
          showToast('Could not extract readable text from this PDF. It may be scanned, image-only, or locked.', 'error')
          return
        }

        setInput(extractedText)
        showToast(`Extracted ${extractedText.split(/\s+/).filter(Boolean).length} words from ${file.name}.`, 'success')
        return
      }

      if (isReadableText) {
        const text = await file.text()
        const nextText = text.trim()

        if (nextText) {
          setInput(nextText)
          showToast(`Loaded text from ${file.name}.`, 'success')
          return
        }
      }

      setInput((current) => {
        const currentText = current.trim()
        const shouldReplace = !currentText || currentText === defaultLecture
        const attachmentText = `Uploaded source: ${file.name}\n\nGenerate structured notes from this uploaded source. Add or paste any lecture details here for more specific results.`

        return shouldReplace ? attachmentText : `${current}\n\nAttached source: ${file.name}`
      })

      showToast(`${file.name} attached as a note source.`, 'success')
    } catch {
      showToast(isPdf ? 'Could not read this PDF. Try a text-based PDF or paste the notes manually.' : 'Could not read that file, but it was attached as a source.', 'error')
    } finally {
      setIsReadingFile(false)
    }
  }

  return (
    <section className="glass-panel min-w-0 overflow-hidden rounded-2xl">
      <div className="border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-indigo-200">AI Notes Generator</p>
            <h1 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">AI Notes Generator</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Turn lectures, PDFs, and rough notes into clean AI-powered study material.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-3 py-2 text-xs text-slate-400">
            <Sparkles className="size-3.5 text-sky-200" aria-hidden="true" />
            Realtime draft
          </div>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 p-4 sm:p-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
        <label className="group relative block min-h-[18rem] min-w-0 overflow-hidden rounded-xl border border-white/10 bg-black/20 transition focus-within:border-indigo-200/40">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste lecture notes, transcript text, class bullets, or rough study material."
            className="min-h-[18rem] w-full min-w-0 resize-none bg-transparent p-5 text-sm leading-7 text-slate-100 placeholder:text-slate-600"
          />
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-lg border border-white/10 bg-[#05070d]/[0.75] px-3 py-2 text-xs text-slate-500 backdrop-blur-xl">
            <span>{input.trim().split(/\s+/).filter(Boolean).length} words</span>
            <span>Saved locally</span>
          </div>
        </label>

        <div className="grid min-w-0 gap-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            onDragEnter={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              void handleFile(event.dataTransfer.files?.[0])
            }}
            className={[
              'min-h-40 min-w-0 rounded-xl border border-dashed p-5 text-left transition',
              isDragging
                ? 'border-sky-200/60 bg-sky-300/10 shadow-[0_0_40px_rgba(56,189,248,0.18)]'
                : 'border-white/14 bg-white/[0.04] hover:border-indigo-200/35 hover:bg-white/[0.065]',
            ].join(' ')}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf,.txt,.md"
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => {
                void handleFile(event.target.files?.[0])
                event.target.value = ''
              }}
              className="hidden"
            />
            <div className="flex items-start gap-3">
              <div className="grid size-11 place-items-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-200">
                <UploadCloud className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-white">Drop PDF lecture</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {isReadingFile ? 'Reading file content...' : fileName || 'PDF, transcript, markdown, or text source'}
                </p>
              </div>
            </div>
            {fileName ? (
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-slate-300">
                {isReadingFile ? (
                  <LoaderCircle className="size-4 animate-spin text-indigo-200" aria-hidden="true" />
                ) : (
                  <FileText className="size-4 text-indigo-200" aria-hidden="true" />
                )}
                <span className="truncate">{isReadingFile ? `Extracting text from ${fileName}` : fileName}</span>
              </div>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onGenerate}
              disabled={isLoading || isReadingFile}
              className="hidden min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_44px_rgba(99,102,241,0.24)] transition hover:brightness-110 disabled:opacity-70 md:inline-flex"
            >
              {isLoading || isReadingFile ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <WandSparkles className="size-4" aria-hidden="true" />
              )}
              {isReadingFile ? 'Reading PDF' : 'Generate Notes'}
            </motion.button>

            <button
              type="button"
              onClick={() => {
                if (isListening) {
                  stopListening()
                  showToast('Voice notes stopped.', 'info')
                  return
                }

                const unsupportedMessage = speechRecognitionSupportMessage()
                if (unsupportedMessage) {
                  showToast(unsupportedMessage, 'error')
                  return
                }

                startListening()
                showToast('Listening for voice notes…', 'info')
              }}
              className={[
                'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium transition',
                voiceActive || isListening
                  ? 'border-rose-200/30 bg-rose-300/10 text-rose-100'
                  : 'border-white/10 bg-white/[0.045] text-slate-200 hover:bg-white/[0.08]',
              ].join(' ')}
            >
              {isListening ? <MicOff className="size-4" aria-hidden="true" /> : <Mic2 className="size-4" aria-hidden="true" />}
              {isListening ? 'Stop Voice' : 'Voice Notes'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
