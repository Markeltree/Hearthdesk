import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'hearthdesk-theme'
const NARROW = '(max-width: 1140px)'
const ThemeContext = createContext(null)
export const useTheme = () => useContext(ThemeContext)

const initialTheme = () => {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(initialTheme)
  const [condensed, setCondensed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)

  useEffect(() => {
    const query = window.matchMedia(NARROW)
    const onChange = () => {
      setNarrow(query.matches)
      setDrawerOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const html = document.documentElement
    html.setAttribute('data-bs-theme', theme)
    html.setAttribute('data-topbar-color', theme)
    html.setAttribute('data-menu-color', theme)
    html.setAttribute('data-menu-size', narrow ? 'hidden' : condensed ? 'condensed' : 'default')
    html.classList.toggle('sidebar-enable', narrow && drawerOpen)
  }, [theme, narrow, condensed, drawerOpen])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => {
        const next = theme === 'dark' ? 'light' : 'dark'
        localStorage.setItem(KEY, next)
        setTheme(next)
      },
      drawerOpen: narrow && drawerOpen,
      toggleMenu: () => (narrow ? setDrawerOpen((open) => !open) : setCondensed((c) => !c)),
      closeDrawer: () => setDrawerOpen(false),
    }),
    [theme, narrow, drawerOpen],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
