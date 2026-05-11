import { Button, Input } from 'antd'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { searchWithEngine } from '../../services/searchService'
import type { SearchEngine } from '../../types/search'
import { SearchEngineSelect } from './SearchEngineSelect'
import styles from './Search.module.css'

const { Search: InputSearch } = Input

interface SearchBarProps {
  engines: SearchEngine[]
  engineId: string
  onEngineChange: (engineId: string) => void
}

export function SearchBar({
  engines,
  engineId,
  onEngineChange,
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const currentEngine = useMemo(
    () => engines.find((engine) => engine.id === engineId) ?? engines[0],
    [engineId, engines],
  )

  const handleSearch = (value: string) => {
    searchWithEngine(currentEngine, value)
  }

  return (
    <div className={styles.bar}>
      <SearchEngineSelect
        engines={engines}
        value={currentEngine.id}
        onChange={onEngineChange}
      />
      <InputSearch
        allowClear
        autoFocus
        className={styles.search}
        enterButton={
          <Button type="primary" icon={<Search size={18} />}>
            搜索
          </Button>
        }
        placeholder={currentEngine.placeholder ?? '输入关键词搜索'}
        size="large"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onSearch={handleSearch}
      />
    </div>
  )
}
