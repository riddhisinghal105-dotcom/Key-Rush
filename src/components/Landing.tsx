import '../landing.css'

export default function Landing({ onPlay, onRain }: { onPlay: () => void; onRain: () => void }) {
  return (
    <div className="lp">
      <div className="lp-wrap">
        <nav className="lp-nav">
          <div className="lp-logo">
            <i /> Key Rush
          </div>
          <button className="lp-btn" onClick={onPlay}>
            Play
          </button>
        </nav>

        <header className="lp-hero">
          <div>
            <h1>
              Type fast. Race friends. Fix your <mark>weak keys</mark>.
            </h1>
            <p>
              A 60-second typing test with live multiplayer races, daily challenges and a key
              heatmap that shows exactly which letters slow you down.
            </p>
            <div className="lp-actions">
              <button className="lp-btn" onClick={onPlay}>
                Start typing
              </button>
              <button className="lp-btn ghost" onClick={onRain}>
                Try Letter Rain
              </button>
            </div>
          </div>

          <div className="lp-demo" aria-hidden="true">
            <div className="lp-dots">
              <span /> <span /> <span />
            </div>
            <div className="lp-line">
              <span className="lp-type">practice makes progress, keep going</span>
            </div>
            <div className="lp-chips">
              <span className="lp-chip">60 seconds</span>
              <span className="lp-chip">Live WPM</span>
              <span className="lp-chip">Ghost run</span>
            </div>
          </div>
        </header>

        <section id="features">
          <h2>What you can do</h2>
          <div className="lp-grid">
            <div className="lp-card c1">
              <h3>Race friends</h3>
              <p>Create a room, share a 4-letter code and race on the same text in real time.</p>
            </div>
            <div className="lp-card c2">
              <h3>Key heatmap</h3>
              <p>See your slowest and most error-prone keys after every run.</p>
            </div>
            <div className="lp-card c3">
              <h3>Daily challenge</h3>
              <p>Everyone gets the same text each day. Compete on the daily leaderboard.</p>
            </div>
            <div className="lp-card c4">
              <h3>Honest scores</h3>
              <p>The server recomputes every score from your keystrokes, so rankings are fair.</p>
            </div>
          </div>
        </section>

        <section className="lp-cta">
          <h2>Ready? It takes a minute.</h2>
          <button className="lp-btn" onClick={onPlay}>
            Play now
          </button>
        </section>

        <footer className="lp-foot">
          Built by Riddhi ·{' '}
          <a href="https://github.com/riddhisinghal105-dotcom/Key-Rush">GitHub</a>
        </footer>
      </div>
    </div>
  )
}