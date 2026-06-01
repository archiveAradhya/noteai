import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { ToastContext } from '../hooks/useToast'

const toastStyles = {
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200/25 bg-emerald-300/10 text-emerald-50',
  },
  error: {
    icon: XCircle,
    className: 'border-rose-200/25 bg-rose-300/10 text-rose-50',
  },
  info: {
    icon: Info,
    className: 'border-sky-200/25 bg-sky-300/10 text-sky-50',
  },
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    setToasts((current) => [...current.slice(-2), { id, message, type }])
    window.setTimeout(() => dismissToast(id), 2800)
  }, [dismissToast])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed right-4 top-20 z-[70] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = toastStyles[toast.type] || toastStyles.info
            const Icon = style.icon

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 24, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-[0_18px_60px_rgba(0,0,0,0.38)] backdrop-blur-xl ${style.className}`}
              >
                <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm leading-5">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="grid size-6 shrink-0 place-items-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
