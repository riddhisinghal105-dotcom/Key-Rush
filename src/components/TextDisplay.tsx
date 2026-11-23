import { useRef, useLayoutEffect, useState } from 'react'

interface TextDisplayProps {
  target: string
  typed: string
}

interface CaretPosition {
  x: number
  y: number
  height: number
}

function TextDisplay({ target, typed }: TextDisplayProps) {
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [caret, setCaret] = useState<CaretPosition | null>(null)

  useLayoutEffect(() => {
    function measure() {
      const index = Math.min(typed.length, target.length - 1)
      const el = charRefs.current[index]
      if (!el) {
        return
      }
      const atEnd = typed.length >= target.length
      setCaret({
        x: el.offsetLeft + (atEnd ? el.offsetWidth : 0),
        y: el.offsetTop,
        height: el.offsetHeight,
      })
    }

    measure()
    window.addEventListener('resize', measure)
    document.fonts.ready.then(measure)

    return () => window.removeEventListener('resize', measure)
  }, [target, typed])

  return (
    <div className="text-wrap">
      <p className="text">
        {target.split('').map((char, index) => {
          let cls = 'char-untyped'
          if (index < typed.length) {
            cls = typed[index] === char ? 'char-correct' : 'char-wrong'
          } else if (index === typed.length) {
            cls = 'char-current'
          }
          return (
            <span
              key={index}
              className={cls}
              ref={(el) => {
                charRefs.current[index] = el
              }}
            >
              {char}
            </span>
          )
        })}
      </p>

      {caret && (
        <div
          className="caret"
          style={{
            height: caret.height,
            transform: `translate(${caret.x}px, ${caret.y}px)`,
          }}
        ></div>
      )}
    </div>
  )
}

export default TextDisplay
