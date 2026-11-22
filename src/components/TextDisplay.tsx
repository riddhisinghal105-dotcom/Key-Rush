interface TextDisplayProps {
  target: string
  typed: string
}

function TextDisplay({ target, typed }: TextDisplayProps) {
  return (
    <p className="text">
      {target.split('').map((char, index) => {
        let cls = 'char-untyped'
        if (index < typed.length) {
          cls = typed[index] === char ? 'char-correct' : 'char-wrong'
        } else if (index === typed.length) {
          cls = 'char-current'
        }
        return (
          <span key={index} className={cls}>
            {char}
          </span>
        )
      })}
    </p>
  )
}

export default TextDisplay