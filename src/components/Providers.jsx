'use client'

import { useMemo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Provider } from 'react-redux'
import { store } from '@/store'
import { ThemeProvider, createTheme, CssBaseline, useMediaQuery } from '@mui/material'
import { setThemeMode } from '@/store/themeSlice'

function createAppTheme(mode) {
  return createTheme({
    palette: {
      mode,
      primary: { main: '#636B2F', contrastText: '#ffffff' },
      secondary: { main: '#8F8FBF' },
      ...(mode === 'light' && {
        background: { default: '#F5F6EE', paper: '#ffffff' },
        text: { primary: '#3D4127', secondary: '#636B2F' },
      }),
      success: { main: '#636B2F' },
      warning: { main: '#D97706' },
      info: { main: '#8F8FBF' },
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500 },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiButton: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600 } },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #D4DE95',
          },
        },
      },
    },
  })
}

function ThemeWrapper({ children }) {
  const dispatch = useDispatch()
  const mode = useSelector((s) => s.theme.mode)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')

  // Load persisted preference on mount
  useEffect(() => {
    const stored = localStorage.getItem('themeMode')
    if (stored) dispatch(setThemeMode(stored))
  }, [dispatch])

  const effectiveMode = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode
  const theme = useMemo(() => createAppTheme(effectiveMode), [effectiveMode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <ThemeWrapper>
        {children}
      </ThemeWrapper>
    </Provider>
  )
}
