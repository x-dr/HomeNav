import { useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../constants/storageKeys'
import type { EffectiveThemeMode, ThemeMode } from '../types/app'
import { useLocalStorage } from './useLocalStorage'

function getSystemTheme(): EffectiveThemeMode {
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }

  return 'light'
}

function isThemeMode(value: string): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function useThemeMode() {
  const [storedThemeMode, setStoredThemeMode] = useLocalStorage<ThemeMode>(
    STORAGE_KEYS.themeMode,
    'system',
  )
  const themeMode = isThemeMode(storedThemeMode) ? storedThemeMode : 'system'
  const [systemTheme, setSystemTheme] = useState<EffectiveThemeMode>(() =>
    getSystemTheme(),
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? 'dark' : 'light')
    }

    updateSystemTheme()
    mediaQuery.addEventListener('change', updateSystemTheme)
    return () => mediaQuery.removeEventListener('change', updateSystemTheme)
  }, [])

  const effectiveTheme = useMemo<EffectiveThemeMode>(
    () => (themeMode === 'system' ? systemTheme : themeMode),
    [systemTheme, themeMode],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = effectiveTheme
    document.documentElement.style.colorScheme = effectiveTheme
  }, [effectiveTheme])

  return {
    themeMode,
    setThemeMode: setStoredThemeMode,
    effectiveTheme,
    isDark: effectiveTheme === 'dark',
  }
}
