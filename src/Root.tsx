import { useState } from 'react'
import App from './App'
import Landing from './components/Landing'

export default function Root() {
  const [view, setView] = useState<'landing' | 'app'>(
    window.location.hash === '#play' ? 'app' : 'landing'
  )

  function go(v: 'landing' | 'app') {
    window.location.hash = v === 'app' ? 'play' : ''
    setView(v)
  }

  if (view === 'landing') return <Landing onPlay={() => go('app')} />

  return (
    <>
      <button className="home-link" onClick={() => go('landing')}>
        ← Home
      </button>
      <App />
    </>
  )
}