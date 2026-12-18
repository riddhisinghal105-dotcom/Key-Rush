import { useState } from 'react'
import App from './App'
import Landing from './components/Landing'
import FallingLetters from './components/FallingLetters'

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
      <FallingLetters />
      <div className="home-row">
        <button className="home-link" onClick={() => go('landing')}>
          ← Home
        </button>
      </div>
      <App />
    </>
  )
}