import type { SearchEngine } from '../types/search'

export const DEFAULT_SEARCH_ENGINE_ID = 'google'

export const searchEngines: SearchEngine[] = [
  {
    id: 'google',
    name: 'Google',
    searchUrl: 'https://www.google.com/search?q={query}',
    placeholder: '用 Google 搜索',
    icon: 'G',
  },
  {
    id: 'bing',
    name: 'Bing',
    searchUrl: 'https://www.bing.com/search?q={query}',
    placeholder: '用 Bing 搜索',
    icon: 'B',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    searchUrl: 'https://duckduckgo.com/?q={query}',
    placeholder: '用 DuckDuckGo 搜索',
    icon: 'D',
  },
  {
    id: 'baidu',
    name: '百度',
    searchUrl: 'https://www.baidu.com/s?wd={query}',
    placeholder: '用百度搜索',
    icon: '百',
  },
  {
    id: 'github',
    name: 'GitHub',
    searchUrl: 'https://github.com/search?q={query}',
    placeholder: '搜索 GitHub',
    icon: 'GH',
  },
]
