import { useCallback, useEffect, useState } from 'react'

type SetValue<T> = T | ((previousValue: T) => T)

function readStoredValue<T>(key: string, initialValue: T): T {
  try {
    const item = window.localStorage.getItem(key)
    return item ? (JSON.parse(item) as T) : initialValue
  } catch {
    return initialValue
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() =>
    readStoredValue(key, initialValue),
  )

  const setValue = useCallback(
    (value: SetValue<T>) => {
      setStoredValue((previousValue) => {
        const nextValue =
          value instanceof Function ? value(previousValue) : value

        window.localStorage.setItem(key, JSON.stringify(nextValue))
        return nextValue
      })
    },
    [key],
  )

  const removeValue = useCallback(() => {
    window.localStorage.removeItem(key)
    setStoredValue(initialValue)
  }, [initialValue, key])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key) {
        setStoredValue(readStoredValue(key, initialValue))
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [initialValue, key])

  return [storedValue, setValue, removeValue] as const
}
