import { useMemo, useRef, useState } from 'react'
import type React from 'react'
import { isLegalMove, legalMoves, sameSquare, squareName } from '../chessRules'
import type { Board as ChessBoard, Piece, Square, WhitePieceType } from '../chessRules'
import { CARDS } from '../cards'
import '../css/board.css'

import pawn from '../assets/wp.png'
import rook from '../assets/wr.png'
import knight from '../assets/wn.png'
import bishop from '../assets/wb.png'
import queen from '../assets/wq.png'
import king from '../assets/wk.png'

const WHITE_IMAGES: Record<WhitePieceType, string> = { pawn, rook, knight, bishop, queen, king }

const imgOf = (p: Piece) => (p.color === 'white' ? WHITE_IMAGES[p.type] : CARDS[p.type].piece)
const nameOf = (p: Piece) => (p.color === 'white' ? `white ${p.type}` : CARDS[p.type].title.replace(' Card', ''))

// Pointer travel (px) before a press turns into a drag rather than a tap
const DRAG_THRESHOLD = 5

// Magnetic drops: a piece snaps to the nearest legal square within this many
// squares of where it is being held, so it needn't sit exactly on top of it
const MAGNET = 0.95

// The touch drag ghost is drawn this many squares above the fingertip, so
// that is the point the player is actually lining up with a square
const TOUCH_LIFT = 0.37

// First-move hint: d2 pawn takes the piece on e3
const HINT = { from: { r: 1, c: 3 }, to: { r: 2, c: 4 } }

type Props = {
  board: ChessBoard
  lastMove: { from: Square; to: Square } | null
  showHint: boolean
  onMove(from: Square, to: Square): void
}

type DragState = {
  from: Square
  pointerId: number
  startX: number
  startY: number
  active: boolean
  wasSelected: boolean
  touch: boolean
}

export default function Board({ board, lastMove, showHint, onMove }: Props) {
  const boardRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLImageElement | null>(null)
  const drag = useRef<DragState | null>(null)
  const ghostPos = useRef({ x: 0, y: 0 })

  const [selected, setSelected] = useState<Square | null>(null)
  const [dragging, setDragging] = useState<Square | null>(null)
  const [hover, setHover] = useState<Square | null>(null)
  const [touchDrag, setTouchDrag] = useState(false)
  const [focus, setFocus] = useState<Square>({ r: 1, c: 4 })

  // Random pop-in delay (0–2s) per square for the intro animation
  const [delays] = useState(() =>
    Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => Math.random() * 2))
  )

  const targets = useMemo(() => (selected ? legalMoves(board, selected) : []), [board, selected])
  const isTarget = (sq: Square) => targets.some(t => sameSquare(t, sq))

  function squareAt(clientX: number, clientY: number): Square | null {
    const rect = boardRef.current!.getBoundingClientRect()
    const c = Math.floor(((clientX - rect.left) / rect.width) * 8)
    const r = 7 - Math.floor(((clientY - rect.top) / rect.height) * 8)
    return r >= 0 && r < 8 && c >= 0 && c < 8 ? { r, c } : null
  }

  // Where a dragged piece would land: the nearest legal square in magnet
  // range, otherwise whatever square is under it (an illegal drop)
  function dropTarget(clientX: number, clientY: number, from: Square, touch: boolean): Square | null {
    const rect = boardRef.current!.getBoundingClientRect()
    const col = ((clientX - rect.left) / rect.width) * 8
    const row = 8 - ((clientY - rect.top) / rect.height) * 8 + (touch ? TOUCH_LIFT : 0)

    let best: Square | null = null
    let bestDist = MAGNET
    for (const t of legalMoves(board, from)) {
      const dist = Math.hypot(t.c + 0.5 - col, t.r + 0.5 - row)
      if (dist < bestDist) {
        best = t
        bestDist = dist
      }
    }
    if (best) return best

    const c = Math.floor(col)
    const r = Math.floor(row)
    return r >= 0 && r < 8 && c >= 0 && c < 8 ? { r, c } : null
  }

  function placeGhost() {
    const ghost = ghostRef.current
    if (ghost) ghost.style.transform = `translate(${ghostPos.current.x}px, ${ghostPos.current.y}px)`
  }

  function tryMove(from: Square, to: Square) {
    if (!isLegalMove(board, from, to)) return false
    onMove(from, to)
    setSelected(null)
    return true
  }

  // Shared by taps and keyboard: select a piece, or move the selected one here
  function activate(sq: Square) {
    if (selected && tryMove(selected, sq)) return
    const piece = board[sq.r][sq.c]
    setSelected(piece?.color === 'white' && !sameSquare(selected, sq) ? sq : null)
  }

  function endDrag() {
    drag.current = null
    setDragging(null)
    setHover(null)
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return
    const sq = squareAt(e.clientX, e.clientY)
    if (!sq) return
    setFocus(sq)

    const piece = board[sq.r][sq.c]
    if (piece?.color !== 'white') {
      activate(sq)
      return
    }

    // Pick the piece up; it only starts following the pointer once it moves
    e.preventDefault()
    boardRef.current!.setPointerCapture(e.pointerId)
    drag.current = {
      from: sq,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      wasSelected: sameSquare(selected, sq),
      touch: e.pointerType === 'touch',
    }
    setSelected(sq)
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointerId) return

    if (!d.active) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < DRAG_THRESHOLD) return
      d.active = true
      setDragging(d.from)
      setTouchDrag(e.pointerType === 'touch')
    }

    const rect = boardRef.current!.getBoundingClientRect()
    ghostPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    placeGhost()

    const sq = dropTarget(e.clientX, e.clientY, d.from, d.touch)
    setHover(prev => (sameSquare(prev, sq) || (!prev && !sq) ? prev : sq))
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointerId) return
    endDrag()

    if (d.active) {
      const sq = dropTarget(e.clientX, e.clientY, d.from, d.touch)
      // An illegal drop puts the piece back down
      if (!sq || !tryMove(d.from, sq)) setSelected(null)
    } else if (d.wasSelected) {
      // Tapping the selected piece again puts it back down
      setSelected(null)
    }
  }

  function focusSquare(sq: Square) {
    setFocus(sq)
    boardRef.current?.querySelector<HTMLElement>(`[data-square="${squareName(sq)}"]`)?.focus()
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step: Record<string, [number, number]> = {
      ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    }
    if (step[e.key]) {
      e.preventDefault()
      const [dr, dc] = step[e.key]
      focusSquare({ r: Math.min(7, Math.max(0, focus.r + dr)), c: Math.min(7, Math.max(0, focus.c + dc)) })
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      activate(focus)
    } else if (e.key === 'Escape') {
      setSelected(null)
    }
  }

  const draggedPiece = dragging && board[dragging.r][dragging.c]

  return (
    <div
      ref={boardRef}
      className={`board${dragging ? ' is-dragging' : ''}`}
      role="grid"
      aria-label="Chessboard. Use arrow keys to move, Enter to pick up and place a piece."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => drag.current && endDrag()}
      onKeyDown={onKeyDown}
      onContextMenu={e => e.preventDefault()}
    >
      {[7, 6, 5, 4, 3, 2, 1, 0].map(r => (
        <div key={r} role="row" className="board-row">
          {[0, 1, 2, 3, 4, 5, 6, 7].map(c => {
            const sq = { r, c }
            const piece = board[r][c]
            const target = isTarget(sq)
            const classes = [
              'square',
              sameSquare(selected, sq) && 'selected',
              lastMove && (sameSquare(lastMove.from, sq) || sameSquare(lastMove.to, sq)) && 'last-move',
              sameSquare(hover, sq) && 'hovered',
              target && (piece ? 'capture-target' : 'move-target'),
            ].filter(Boolean).join(' ')

            return (
              <div
                key={c}
                role="gridcell"
                data-square={squareName(sq)}
                className={classes}
                tabIndex={sameSquare(focus, sq) ? 0 : -1}
                aria-selected={sameSquare(selected, sq)}
                aria-label={`${squareName(sq)}${piece ? `, ${nameOf(piece)}` : ''}${target ? ', legal move' : ''}`}
              >
                {piece && (
                  <img
                    src={imgOf(piece)}
                    alt=""
                    draggable={false}
                    data-piece={piece.type}
                    className={`piece piece--${piece.color}${sameSquare(dragging, sq) ? ' lifted' : ''}`}
                    style={{ '--delay': `${delays[r][c]}s` } as React.CSSProperties}
                  />
                )}
              </div>
            )
          })}
        </div>
      ))}

      {showHint && <HintArrow from={HINT.from} to={HINT.to} />}

      {draggedPiece && (
        <img
          ref={el => {
            ghostRef.current = el
            placeGhost()
          }}
          src={imgOf(draggedPiece)}
          alt=""
          className={`drag-ghost${touchDrag ? ' drag-ghost--touch' : ''}`}
        />
      )}
    </div>
  )
}

// Arrow drawn in board units (one square = 1) so it scales with the board
function HintArrow({ from, to }: { from: Square; to: Square }) {
  const x1 = from.c + 0.5, y1 = 7.5 - from.r
  const x2 = to.c + 0.5, y2 = 7.5 - to.r
  const len = Math.hypot(x2 - x1, y2 - y1)
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const head = 0.32
  // Stop a little short of the target's centre so the arrow doesn't cover the piece
  const tip = len - 0.12

  return (
    <svg className="hint-arrow" viewBox="0 0 8 8" aria-hidden="true">
      <g transform={`translate(${x1} ${y1}) rotate(${angle})`}>
        <g className="hint-arrow__body">
          <rect x={0.2} y={-0.08} width={tip - head - 0.2} height={0.16} />
          <polygon points={`${tip - head},-0.23 ${tip},0 ${tip - head},0.23`} />
        </g>
      </g>
    </svg>
  )
}
