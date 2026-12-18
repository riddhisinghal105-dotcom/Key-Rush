import { useState } from 'react'
import App from './App'
import Landing from './components/Landing'
import LetterRain from './components/LetterRain'
import FallingLetters from './components/FallingLetters'

type View = 'landing' | 'app' | 'rain'

function fromHash(): View {
  const h = window.location.hash
  return h === '#play' ? 'app' : h === '#rain' ? 'rain' : 'landing'
}

export default function Root() {
  const [view, setView] = useState<View>(fromHash())

  function go(v: View) {
    window.location.hash = v === 'app' ? 'play' : v === 'rain' ? 'rain' : ''
    setView(v)
  }

  if (view === 'landing') {
    return <Landing onPlay={() => go('app')} onRain={() => go('rain')} />
  }

  return (
    <>
      <FallingLetters />
      <div className="home-row">
        {view === 'app' && (
          <button className="home-link" onClick={() => go('rain')}>
            Letter Rain
          </button>
        )}
        {view === 'rain' && (
          <button className="home-link" onClick={() => go('app')}>
            Typing test
          </button>
        )}
        <button className="home-link" onClick={() => go('landing')}>
          ← Home
        </button>
      </div>
      {view === 'app' ? <App /> : <LetterRain />}
    </>
  )
}