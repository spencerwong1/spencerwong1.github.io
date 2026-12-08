import { useRef, useState } from 'react'
import type { BlackPieceType } from '../chessRules'
import { CARDS } from '../cards'
import { useOverlay } from '../useOverlay'
import '../css/card.css'

type Props = {
  piece: BlackPieceType
  onClose(): void
}

export function CapturedCard({ piece, onClose }: Props) {
  const card = CARDS[piece]
  const [step, setStep] = useState(0)
  const story = card.story ?? []
  const titleId = `card-title-${piece}`

  const closeRef = useRef<HTMLButtonElement>(null)
  useOverlay(onClose, { focus: closeRef })

  return (
    <aside className="card-panel" role="dialog" aria-labelledby={titleId}>
      <div className="card-verdict">
        <span>{card.verdict.label}</span>
        <img src={card.verdict.icon} alt="" />
        <button ref={closeRef} className="card-close" onClick={onClose} aria-label="Close card">
          ×
        </button>
      </div>

      <article className="card">
        <h2 id={titleId} className="card-title">{card.title}</h2>

        <div className="card-media">
          <img src={card.image} alt={`${card.title} preview`} />
        </div>

        {card.links && (
          <ul className="card-links">
            {card.links.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  title={link.label}
                  aria-label={link.label}
                >
                  <img src={link.icon} alt="" />
                </a>
              </li>
            ))}
          </ul>
        )}

        {card.facts && (
          <dl className="card-facts">
            {card.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}:</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {story.length > 0 && (
          <div className="card-story">
            <p className="card-story-label">[ Description ]</p>
            <p className="card-story-text" aria-live="polite">{story[step]}</p>
            {story.length > 1 && (
              <div className="card-story-footer">
                <span className="card-story-count">{step + 1} / {story.length}</span>
                {step < story.length - 1 && (
                  <button className="card-next" onClick={() => setStep(s => s + 1)} aria-label="Continue story">
                    ▼
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </article>
    </aside>
  )
}
