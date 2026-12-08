import { useCallback, useEffect, useState } from 'react'
import Board from './Board'
import { CapturedCard } from './CapturedCard'
import { BLACK_PIECE_COUNT, createInitialBoard, doMove } from '../chessRules'
import type { BlackPieceType, Square } from '../chessRules'
import { CARDS } from '../cards'
import { useBackdropClose } from '../useOverlay'
import { playCapture, playMove, playWin } from '../sound'
import '../css/game.css'

// Pieces pop in over ~2s; keep the intro class until they've all landed
const INTRO_MS = 2500

export default function Game() {
  const [round, setRound] = useState(0)
  const [board, setBoard] = useState(createInitialBoard)
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null)
  const [captured, setCaptured] = useState<BlackPieceType[]>([])
  const [activeCard, setActiveCard] = useState<BlackPieceType | null>(null)
  const [intro, setIntro] = useState(true)

  useEffect(() => {
    const id = setTimeout(() => setIntro(false), INTRO_MS)
    return () => clearTimeout(id)
  }, [round])

  function handleMove(from: Square, to: Square) {
    const target = board[to.r][to.c]
    setBoard(doMove(board, from, to))
    setLastMove({ from, to })
    // Don't leave the moved piece waiting on its random pop-in delay
    setIntro(false)
    if (target?.color === 'black') {
      setCaptured(prev => [...prev, target.type])
      setActiveCard(target.type)
      if (captured.length + 1 === BLACK_PIECE_COUNT) playWin()
      else playCapture()
    } else {
      playMove()
    }
  }

  function restart() {
    setBoard(createInitialBoard())
    setLastMove(null)
    setCaptured([])
    setActiveCard(null)
    setIntro(true)
    setRound(n => n + 1)
  }

  const closeCard = useCallback(() => setActiveCard(null), [])
  const backdropProps = useBackdropClose(closeCard)

  const remaining = BLACK_PIECE_COUNT - captured.length
  const won = remaining === 0
  const evalPercent = 50 + (50 * captured.length) / BLACK_PIECE_COUNT

  return (
    <main className={`game${intro ? ' intro' : ''}${activeCard ? ' has-card' : ''}${won ? ' won' : ''}`}>
      <div className="play-area">
        <div
          className="eval-bar"
          role="meter"
          aria-label="Pieces captured"
          aria-valuemin={0}
          aria-valuemax={BLACK_PIECE_COUNT}
          aria-valuenow={captured.length}
          aria-valuetext={remaining ? `${remaining} pieces left to capture` : 'All pieces captured'}
        >
          <div className="eval-fill" style={{ height: `${evalPercent}%` }} />
          <span className="eval-label">{remaining ? `M${remaining}` : '1-0'}</span>
        </div>

        <div className="board-frame">
          <Board key={round} board={board} lastMove={lastMove} showHint={!lastMove} onMove={handleMove} />
        </div>

        <div className="side-tray">
          {captured.length > 0 && (
            <ul className="captured-list" aria-label="Captured pieces">
              {captured.map(type => (
                <li key={type}>
                  <button
                    className={`captured-icon${activeCard === type ? ' active' : ''}`}
                    onClick={() => setActiveCard(type)}
                    aria-label={`Open ${CARDS[type].title}`}
                    title={CARDS[type].title}
                  >
                    <img src={CARDS[type].piece} alt="" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {lastMove && (
            <button className={`restart-btn${won && !activeCard ? ' nudge' : ''}`} onClick={restart} aria-label="Restart game" title="Restart game">
              ↺
            </button>
          )}
        </div>
      </div>

      <div
        className={`card-slot${activeCard ? ' open' : ''}`}
        {...backdropProps}
      >
        {activeCard && <CapturedCard key={activeCard} piece={activeCard} onClose={closeCard} />}
      </div>

      {/* Soft one-off flourish the moment the last black piece is taken */}
      {won && <div className="win-glow" aria-hidden="true" />}
    </main>
  )
}
