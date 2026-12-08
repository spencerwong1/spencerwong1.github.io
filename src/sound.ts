import { useSyncExternalStore } from 'react'

/*
 * Sound effects, synthesised with the Web Audio API so there are no audio
 * files to load. Muted until the visitor turns it on, and the choice is
 * remembered. Turning it on is a tap, which also satisfies mobile browsers'
 * "audio needs a user gesture" rule.
 */

const STORAGE_KEY = 'chessboard-muted'

let muted = true
try {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved !== null) muted = saved === '1'
} catch {
  // Storage can be blocked (private windows); default to muted
}

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const useMuted = () => useSyncExternalStore(subscribe, () => muted)

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noiseBuffer(c: AudioContext) {
  if (!noise) {
    noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.05), c.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return noise
}

/** A wooden "tock": a quick low thump plus a short filtered click */
function tock(c: AudioContext, at: number, freq: number, volume: number) {
  const body = c.createOscillator()
  const bodyGain = c.createGain()
  body.type = 'sine'
  body.frequency.setValueAtTime(freq, at)
  body.frequency.exponentialRampToValueAtTime(freq * 0.45, at + 0.09)
  bodyGain.gain.setValueAtTime(volume, at)
  bodyGain.gain.exponentialRampToValueAtTime(0.001, at + 0.11)
  body.connect(bodyGain).connect(c.destination)
  body.start(at)
  body.stop(at + 0.12)

  const click = c.createBufferSource()
  const filter = c.createBiquadFilter()
  const clickGain = c.createGain()
  click.buffer = noiseBuffer(c)
  filter.type = 'bandpass'
  filter.frequency.value = freq * 9
  clickGain.gain.setValueAtTime(volume * 0.6, at)
  clickGain.gain.exponentialRampToValueAtTime(0.001, at + 0.04)
  click.connect(filter).connect(clickGain).connect(c.destination)
  click.start(at)
}

/** One soft bell-like note */
function chime(c: AudioContext, at: number, freq: number, volume: number) {
  for (const [mult, level] of [[1, 1], [2, 0.25]] as const) {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq * mult
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume * level, at + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4)
    osc.connect(gain).connect(c.destination)
    osc.start(at)
    osc.stop(at + 1.5)
  }
}

function play(fn: (c: AudioContext, now: number) => void) {
  if (muted) return
  const c = audio()
  if (c) fn(c, c.currentTime)
}

export const playMove = () => play((c, t) => tock(c, t, 190, 0.35))

export const playCapture = () =>
  play((c, t) => {
    tock(c, t, 150, 0.5)
    tock(c, t + 0.07, 260, 0.2)
  })

/** The final capture: the usual capture sound, then a gentle rising chime */
export const playWin = () =>
  play((c, t) => {
    tock(c, t, 150, 0.5)
    tock(c, t + 0.07, 260, 0.2)
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => chime(c, t + 0.3 + i * 0.15, freq, 0.12))
  })

export function toggleMuted() {
  muted = !muted
  try {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0')
  } catch {
    // Not remembered, but still works for this visit
  }
  listeners.forEach(fn => fn())
  // Unmuting is a tap, so start the audio engine here and confirm with a tick
  if (!muted) playMove()
}
