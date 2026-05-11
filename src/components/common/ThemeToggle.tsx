import { Button } from 'antd'
import { Monitor, Moon, Sun } from 'lucide-react'
import type { ThemeMode } from '../../types/app'

interface ThemeToggleProps {
  value: ThemeMode
  onChange: (value: ThemeMode) => void
}

const nextThemeMode: Record<ThemeMode, ThemeMode> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
}

const themeModeTitle: Record<ThemeMode, string> = {
  system: '跟随系统',
  light: '浅色模式',
  dark: '深色模式',
}

function ThemeIcon({ value }: { value: ThemeMode }) {
  if (value === 'light') {
    return <Sun size={18} />
  }

  if (value === 'dark') {
    return <Moon size={18} />
  }

  return <Monitor size={18} />
}

export function ThemeToggle({ value, onChange }: ThemeToggleProps) {
  return (
    <Button
      aria-label={`当前为${themeModeTitle[value]}，点击切换`}
      icon={<ThemeIcon value={value} />}
      shape="circle"
      title={themeModeTitle[value]}
      onClick={() => onChange(nextThemeMode[value])}
    />
  )
}
