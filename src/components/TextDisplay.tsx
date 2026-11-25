import { useRef, useLayoutEffect, useEffect, useState } from 'react' // NEW: useEffect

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
  const wrapRef = useRef<HTMLDivElement>(null) // NEW
  const prevTyped = useRef('') // NEW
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

  // NEW: shake the text when a wrong letter is typed
  useEffect(() => {
    const previous = prevTyped.current
    prevTyped.current = typed

    if (typed.length <= previous.length) {
      return
    }

    const last = typed.length - 1
    if (typed[last] === target[last]) {
      return
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reduceMotion || !wrapRef.current) {
      return
    }

    wrapRef.current.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(4px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 220, easing: 'ease-out' }
    )
  }, [typed, target])

  return (
    <div className="text-wrap" ref={wrapRef}>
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
export interface Keystroke {
  kind: 'type' | 'delete'
  char: string
  expected: string
  correct: boolean
  time: number
}

export function buildKeystrokes(
  target: string,
  previousTyped: string,
  newTyped: string,
  time: number
): Keystroke[] {
  const entries: Keystroke[] = []

  if (newTyped.length > previousTyped.length) {
    for (let i = previousTyped.length; i < newTyped.length; i++) {
      entries.push({
        kind: 'type',
        char: newTyped[i],
        expected: target[i] ?? '',
        correct: newTyped[i] === target[i],
        time: time,
      })
    }
  } else if (newTyped.length < previousTyped.length) {
    entries.push({ kind: 'delete', char: '', expected: '', correct: true, time: time })
  }

  return entries
}

export function calculateKeystrokeAccuracy(log: Keystroke[]): number {
  const typedKeys = log.filter((k) => k.kind === 'type')
  if (typedKeys.length === 0) {
    return 100
  }
  const correct = typedKeys.filter((k) => k.correct).length
  return Math.round((correct / typedKeys.length) * 100)
}