import { toggleMuted, useMuted } from '../sound'

export default function SoundToggle() {
  const muted = useMuted()

  return (
    <button
      className="sound-btn"
      onClick={toggleMuted}
      aria-label="Sound effects"
      aria-pressed={!muted}
      title={muted ? 'Turn sound on' : 'Mute sound'}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z" fill="currentColor" />
        {muted ? (
          <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path
            d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </button>
  )
}
