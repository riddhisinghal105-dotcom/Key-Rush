import { useState, useEffect } from 'react'

const THEMES = ['synthwave', 'terminal', 'clean']

function loadTheme(): string {
  try {
    const saved = localStorage.getItem('theme')
    return saved && THEMES.includes(saved) ? saved : 'clean'
  } catch {
    return 'clean'
  }
}

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(loadTheme)

  // runs whenever theme changes: tag <html> and remember the choice
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignore (private mode etc.)
    }
  }, [theme])

  function next() {
    setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length])
  }

  return (
    <button className="btn" onClick={next}>
      Theme: {theme}
    </button>
  )
}