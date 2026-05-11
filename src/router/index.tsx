import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppFooter } from '../components/layout/AppFooter'
import { AppHeader } from '../components/layout/AppHeader'
import { PageContainer } from '../components/layout/PageContainer'
import styles from '../components/layout/Layout.module.css'
import { Home } from '../pages/Home'
import { NotFound } from '../pages/NotFound'
import { Settings } from '../pages/Settings'
import type { ThemeMode } from '../types/app'

interface AppRouterProps {
  searchEngineId: string
  themeMode: ThemeMode
  onSearchEngineChange: (engineId: string) => void
  onThemeModeChange: (themeMode: ThemeMode) => void
}

export function AppRouter({
  searchEngineId,
  themeMode,
  onSearchEngineChange,
  onThemeModeChange,
}: AppRouterProps) {
  return (
    <HashRouter>
      <div className={styles.shell}>
        <AppHeader
          themeMode={themeMode}
          onThemeModeChange={onThemeModeChange}
        />
        <Routes>
          <Route
            path="/"
            element={
              <PageContainer>
                <Home
                  searchEngineId={searchEngineId}
                  onSearchEngineChange={onSearchEngineChange}
                />
              </PageContainer>
            }
          />
          <Route
            path="/settings"
            element={
              <PageContainer>
                <Settings
                  searchEngineId={searchEngineId}
                  themeMode={themeMode}
                  onSearchEngineChange={onSearchEngineChange}
                  onThemeModeChange={onThemeModeChange}
                />
              </PageContainer>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <AppFooter />
      </div>
    </HashRouter>
  )
}
