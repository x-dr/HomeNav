import { App as AntApp, ConfigProvider, theme } from 'antd'
import type { ThemeConfig } from 'antd'
import { useMemo } from 'react'
import {
  DEFAULT_SEARCH_ENGINE_ID,
  searchEngines,
} from './config/searchEngines'
import { STORAGE_KEYS } from './constants/storageKeys'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useThemeMode } from './hooks/useThemeMode'
import { AppRouter } from './router'

const AIRTABLE_FONT =
  "'Haas', -apple-system, system-ui, 'Segoe UI', Roboto, sans-serif"

function App() {
  const { themeMode, setThemeMode, isDark } = useThemeMode()
  const [storedSearchEngineId, setSearchEngineId] = useLocalStorage(
    STORAGE_KEYS.searchEngine,
    DEFAULT_SEARCH_ENGINE_ID,
  )
  const searchEngineId = searchEngines.some(
    (engine) => engine.id === storedSearchEngineId,
  )
    ? storedSearchEngineId
    : DEFAULT_SEARCH_ENGINE_ID

  const antdTheme = useMemo<ThemeConfig>(
    () => ({
      algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: {
        colorPrimary: isDark ? '#5d9df2' : '#1b61c9',
        colorLink: isDark ? '#8bb8ff' : '#254fad',
        colorText: isDark ? '#eef3f8' : '#181d26',
        colorTextSecondary: isDark
          ? 'rgba(236, 241, 248, 0.68)'
          : 'rgba(4, 14, 32, 0.69)',
        colorTextTertiary: isDark
          ? 'rgba(236, 241, 248, 0.52)'
          : 'rgba(4, 14, 32, 0.48)',
        colorBgBase: isDark ? '#10161d' : '#ffffff',
        colorBgContainer: isDark ? '#171d24' : '#ffffff',
        colorBgElevated: isDark ? '#1c242e' : '#ffffff',
        colorBgLayout: isDark ? '#10161d' : '#f8fafc',
        colorFillSecondary: isDark
          ? 'rgba(93, 157, 242, 0.16)'
          : 'rgba(27, 97, 201, 0.08)',
        colorBorder: isDark ? '#2b3644' : '#e0e2e6',
        colorBorderSecondary: isDark
          ? 'rgba(255, 255, 255, 0.1)'
          : 'rgba(224, 226, 230, 0.72)',
        borderRadius: 12,
        borderRadiusLG: 16,
        borderRadiusSM: 8,
        boxShadow: isDark
          ? 'rgba(0, 0, 0, 0.42) 0 0 1px, rgba(0, 0, 0, 0.28) 0 0 2px, rgba(93, 157, 242, 0.2) 0 1px 3px'
          : 'rgba(0, 0, 0, 0.32) 0 0 1px, rgba(0, 0, 0, 0.08) 0 0 2px, rgba(45, 127, 249, 0.28) 0 1px 3px',
        boxShadowSecondary: isDark
          ? 'rgba(0, 0, 0, 0.3) 0 1px 2px, rgba(0, 0, 0, 0.32) 0 16px 40px'
          : 'rgba(15, 48, 106, 0.05) 0 1px 2px, rgba(15, 48, 106, 0.06) 0 10px 30px',
        controlHeight: 38,
        controlHeightLG: 48,
        controlHeightSM: 32,
        fontFamily: AIRTABLE_FONT,
        fontSize: 14,
        fontSizeLG: 16,
        lineHeight: 1.45,
      },
      components: {
        Button: {
          contentFontSize: 14,
          contentFontSizeLG: 15,
          defaultBg: isDark ? '#171d24' : '#ffffff',
          defaultBorderColor: isDark ? '#2b3644' : '#e0e2e6',
          defaultColor: isDark ? '#eef3f8' : '#181d26',
          defaultHoverBg: isDark ? '#202832' : '#f8fafc',
          defaultHoverBorderColor: isDark ? '#5d9df2' : '#1b61c9',
          defaultHoverColor: isDark ? '#8bb8ff' : '#254fad',
          defaultShadow: 'none',
          fontWeight: 500,
          paddingInline: 16,
          paddingInlineLG: 20,
          primaryColor: '#ffffff',
          primaryShadow: isDark
            ? 'rgba(93, 157, 242, 0.22) 0 1px 3px'
            : 'rgba(45, 127, 249, 0.28) 0 1px 3px',
        },
        Card: {
          bodyPadding: 0,
        },
        Form: {
          itemMarginBottom: 18,
          labelColor: isDark ? '#eef3f8' : '#181d26',
          labelFontSize: 13,
        },
        Input: {
          activeBorderColor: isDark ? '#5d9df2' : '#1b61c9',
          activeShadow: isDark
            ? '0 0 0 3px rgba(93, 157, 242, 0.18)'
            : '0 0 0 3px rgba(27, 97, 201, 0.12)',
          hoverBg: isDark ? '#171d24' : '#ffffff',
          hoverBorderColor: isDark ? '#5d9df2' : '#1b61c9',
          inputFontSizeLG: 15,
          paddingBlockLG: 10,
          paddingInlineLG: 16,
        },
        Modal: {
          contentBg: isDark ? '#171d24' : '#ffffff',
          footerBg: isDark ? '#171d24' : '#ffffff',
          headerBg: isDark ? '#171d24' : '#ffffff',
          titleColor: isDark ? '#eef3f8' : '#181d26',
          titleFontSize: 18,
        },
        Select: {
          activeBorderColor: isDark ? '#5d9df2' : '#1b61c9',
          activeOutlineColor: isDark
            ? 'rgba(93, 157, 242, 0.18)'
            : 'rgba(27, 97, 201, 0.12)',
          hoverBorderColor: isDark ? '#5d9df2' : '#1b61c9',
          optionActiveBg: isDark ? '#202832' : '#f8fafc',
          optionSelectedBg: isDark
            ? 'rgba(93, 157, 242, 0.16)'
            : 'rgba(27, 97, 201, 0.08)',
          optionSelectedColor: isDark ? '#8bb8ff' : '#254fad',
          optionSelectedFontWeight: 600,
          selectorBg: isDark ? '#171d24' : '#ffffff',
        },
        Tabs: {
          horizontalItemGutter: 4,
          horizontalItemPadding: '10px 14px',
          inkBarColor: isDark ? '#5d9df2' : '#1b61c9',
          itemActiveColor: isDark ? '#8bb8ff' : '#254fad',
          itemColor: isDark
            ? 'rgba(236, 241, 248, 0.68)'
            : 'rgba(4, 14, 32, 0.69)',
          itemHoverColor: isDark ? '#8bb8ff' : '#254fad',
          itemSelectedColor: isDark ? '#8bb8ff' : '#254fad',
          titleFontSize: 14,
        },
      },
    }),
    [isDark],
  )

  return (
    <ConfigProvider theme={antdTheme}>
      <AntApp>
        <AppRouter
          searchEngineId={searchEngineId}
          themeMode={themeMode}
          onSearchEngineChange={setSearchEngineId}
          onThemeModeChange={setThemeMode}
        />
      </AntApp>
    </ConfigProvider>
  )
}

export default App
