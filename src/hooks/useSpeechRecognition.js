import { useRef, useState } from 'react'

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition
}

export function speechRecognitionSupportMessage() {
  if (getSpeechRecognition()) return ''

  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
  return isSafari
    ? 'Voice notes are not supported in this Safari browser. Please use Chrome or Edge, or paste the transcript manually.'
    : 'SpeechRecognition is not supported in this browser. Please use Chrome or Edge.'
}

export function useSpeechRecognition({ onResult, onError }) {
  const recognitionRef = useRef(null)
  const [isListening, setIsListening] = useState(false)

  function stopListening() {
    try {
      recognitionRef.current?.stop()
    } catch {
      recognitionRef.current = null
    }
    setIsListening(false)
  }

  function startListening() {
    const SpeechRecognition = getSpeechRecognition()
    const unsupportedMessage = speechRecognitionSupportMessage()

    if (!SpeechRecognition) {
      onError?.(unsupportedMessage)
      return
    }

    if (isListening) {
      stopListening()
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onerror = (event) => {
      setIsListening(false)
      if (event.error === 'not-allowed') {
        onError?.('Microphone permission was denied. Allow microphone access and try again.')
        return
      }
      onError?.(`Voice input stopped: ${event.error || 'unknown error'}.`)
    }
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .slice(event.resultIndex)
        .filter((result) => result.isFinal)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim()

      if (transcript) onResult?.(transcript)
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setIsListening(false)
      onError?.('Voice input could not start. Check microphone permission and try again.')
    }
  }

  return {
    isListening,
    startListening,
    stopListening,
    toggleListening: isListening ? stopListening : startListening,
  }
}
