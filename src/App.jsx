import { useState } from 'react'
import './App.css'

const BUTTONS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
]

const OPERATORS = {
  '÷': (a, b) => a / b,
  '×': (a, b) => a * b,
  '−': (a, b) => a - b,
  '+': (a, b) => a + b,
}

export default function App() {
  // The value currently shown on screen.
  const [display, setDisplay] = useState('0')
  // The stored left-hand operand, kept as a string.
  const [previous, setPrevious] = useState(null)
  // The pending operator symbol, or null.
  const [operator, setOperator] = useState(null)
  // True right after an operator press, so the next digit starts fresh.
  const [overwrite, setOverwrite] = useState(false)

  function inputDigit(digit) {
    if (overwrite) {
      setDisplay(digit)
      setOverwrite(false)
      return
    }
    setDisplay(display === '0' ? digit : display + digit)
  }

  function inputDot() {
    if (overwrite) {
      setDisplay('0.')
      setOverwrite(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  function clear() {
    setDisplay('0')
    setPrevious(null)
    setOperator(null)
    setOverwrite(false)
  }

  function toggleSign() {
    setDisplay((d) => (parseFloat(d) === 0 ? d : String(parseFloat(d) * -1)))
  }

  function percent() {
    setDisplay((d) => String(parseFloat(d) / 100))
  }

  function compute() {
    const current = parseFloat(display)
    const left = parseFloat(previous)
    const result = OPERATORS[operator](left, current)
    // Trim floating-point noise while keeping integers clean.
    return String(parseFloat(result.toPrecision(12)))
  }

  function chooseOperator(nextOperator) {
    if (operator && previous !== null && !overwrite) {
      const result = compute()
      setDisplay(result)
      setPrevious(result)
    } else {
      setPrevious(display)
    }
    setOperator(nextOperator)
    setOverwrite(true)
  }

  function equals() {
    if (operator === null || previous === null) return
    const result = compute()
    setDisplay(result)
    setPrevious(null)
    setOperator(null)
    setOverwrite(true)
  }

  function handleClick(label) {
    if (label >= '0' && label <= '9') return inputDigit(label)
    switch (label) {
      case '.':
        return inputDot()
      case 'C':
        return clear()
      case '±':
        return toggleSign()
      case '%':
        return percent()
      case '=':
        return equals()
      default:
        return chooseOperator(label)
    }
  }

  return (
    <div className="calculator">
      <div className="display">{display}</div>
      <div className="keypad">
        {BUTTONS.flat().map((label) => {
          const isOperator = label in OPERATORS || label === '='
          return (
            <button
              key={label}
              className={[
                'key',
                isOperator ? 'key--operator' : '',
                label === '0' ? 'key--zero' : '',
                operator === label && overwrite ? 'key--active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => handleClick(label)}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
