import { useEffect, useState } from 'react'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const savedValue = window.localStorage.getItem(key)
      if (savedValue) return JSON.parse(savedValue)
    } catch {
      return typeof initialValue === 'function' ? initialValue() : initialValue
    }

    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // localStorage can be unavailable in strict privacy contexts.
    }
  }, [key, value])

  return [value, setValue]
}
