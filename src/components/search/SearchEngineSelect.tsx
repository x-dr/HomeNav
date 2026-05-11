import { Select } from 'antd'
import type { SearchEngine } from '../../types/search'
import styles from './Search.module.css'

interface SearchEngineSelectProps {
  engines: SearchEngine[]
  value: string
  onChange: (value: string) => void
}

export function SearchEngineSelect({
  engines,
  value,
  onChange,
}: SearchEngineSelectProps) {
  return (
    <Select
      aria-label="选择搜索引擎"
      className={styles.engineSelect}
      options={engines.map((engine) => ({
        value: engine.id,
        label: `${engine.icon ? `${engine.icon} ` : ''}${engine.name}`,
      }))}
      popupMatchSelectWidth={220}
      value={value}
      onChange={onChange}
    />
  )
}
