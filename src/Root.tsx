import { useState } from 'react'
import App from './App'
import Landing from './components/Landing'
import LetterRain from './components/LetterRain'
import FallingLetters from './components/FallingLetters'
import EmailLinkModal from './components/EmailLinkModal'

type View = 'landing' | 'app' | 'rain'

function fromHash(): View {
  const h = window.location.hash
  return h === '#play' ? 'app' : h === '#rain' ? 'rain' : 'landing'
}

// reads links like  /#verify=abc123  or  /#reset=abc123
function emailLink(): { kind: 'verify' | 'reset'; token: string } | null {
  const m = window.location.hash.match(/^#(verify|reset)=([a-f0-9]+)$/)
  return m ? { kind: m[1] as 'verify' | 'reset', token: m[2] } : null
}

export default function Root() {
  const [view, setView] = useState<View>(fromHash())
  const [link, setLink] = useState(emailLink())

  function go(v: View) {
    window.location.hash = v === 'app' ? 'play' : v === 'rain' ? 'rain' : ''
    setView(v)
  }

  function closeLink() {
    setLink(null)
    go('app')
  }

  const linkModal = link ? (
    <EmailLinkModal kind={link.kind} token={link.token} onClose={closeLink} />
  ) : null

  if (view === 'landing') {
    return (
      <>
        {linkModal}
        <Landing onPlay={() => go('app')} onRain={() => go('rain')} />
      </>
    )
  }

  return (
    <>
      {linkModal}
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