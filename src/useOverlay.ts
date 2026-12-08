import { useEffect, useRef } from 'react'
import type React from 'react'

// Open overlays, newest last. Escape only closes the topmost one.
const stack: Array<() => void> = []

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') stack[stack.length - 1]?.()
}

type Options = {
  /** Element to focus on open (falls back to the overlay itself) */
  focus?: React.RefObject<HTMLElement | null>
  /** Make everything else in the overlay's parent inert while open */
  modal?: React.RefObject<HTMLElement | null>
}

/**
 * Shared behaviour for overlays: Escape closes only the topmost one, focus
 * moves in on open and returns to where it was on close, and a modal overlay
 * makes the rest of the page inert.
 */
export function useOverlay(onClose: () => void, { focus, modal }: Options = {}) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const close = () => closeRef.current()
    if (stack.length === 0) window.addEventListener('keydown', onKeyDown)
    stack.push(close)

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    focus?.current?.focus()

    const inerted: Element[] = []
    const overlay = modal?.current
    if (overlay?.parentElement) {
      for (const el of Array.from(overlay.parentElement.children)) {
        if (el !== overlay && !el.hasAttribute('inert')) {
          el.setAttribute('inert', '')
          inerted.push(el)
        }
      }
    }

    return () => {
      stack.splice(stack.indexOf(close), 1)
      if (stack.length === 0) window.removeEventListener('keydown', onKeyDown)
      inerted.forEach(el => el.removeAttribute('inert'))
      if (previous?.isConnected) previous.focus()
    }
    // focus/modal are stable refs; close goes through closeRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/**
 * Props that close an overlay when its backdrop is clicked. The press must
 * also start on the backdrop: a tap that opens the overlay (e.g. a capture)
 * fires its click after the overlay appears, which would otherwise close it.
 */
export function useBackdropClose(onClose: () => void) {
  const pressed = useRef(false)
  return {
    onPointerDown: (e: React.PointerEvent) => {
      pressed.current = e.target === e.currentTarget
    },
    onClick: (e: React.MouseEvent) => {
      if (pressed.current && e.target === e.currentTarget) onClose()
      pressed.current = false
    },
  }
}
