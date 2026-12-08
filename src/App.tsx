import { useCallback, useState } from 'react'
import Game from './components/Game'
import Instructions from './components/Instructions'
import SoundToggle from './components/SoundToggle'

export default function App() {
  const [showInstructions, setShowInstructions] = useState(true)
  const closeInstructions = useCallback(() => setShowInstructions(false), [])

  return (
    <>
      <header className="site-header">
        <SoundToggle />
        <h1 className="site-title">Spencer’s Chessboard</h1>
        <button className="help-btn" onClick={() => setShowInstructions(true)} aria-label="How to play">
          ?
        </button>
      </header>

      <Game />

      {showInstructions && <Instructions onClose={closeInstructions} />}
    </>
  )
}
