import { useRef } from 'react'
import { useBackdropClose, useOverlay } from '../useOverlay'
import '../css/instructions.css'

type Props = {
  onClose(): void
}

export default function Instructions({ onClose }: Props) {
  const startRef = useRef<HTMLButtonElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  useOverlay(onClose, { focus: startRef, modal: overlayRef })

  return (
    <div ref={overlayRef} className="instructions-overlay" {...useBackdropClose(onClose)}>
      <div className="instructions-modal" role="dialog" aria-modal="true" aria-labelledby="instructions-title">
        <button className="instructions-close-btn" onClick={onClose} aria-label="Close instructions">
          ×
        </button>

        <h2 id="instructions-title">How to Play</h2>
        <p>You’re playing as <strong>White</strong>. Defeat me by capturing all my pieces!</p>
        <ul>
          <li>Drag a piece to move it, or tap it and then tap a highlighted square.</li>
          <li>Each black piece is one of my projects. Capture it to reveal its card.</li>
          <li>Every capture fills your eval bar a little more.</li>
        </ul>

        <button ref={startRef} className="instructions-start-btn" onClick={onClose}>
          Let’s play
        </button>
      </div>
    </div>
  )
}
