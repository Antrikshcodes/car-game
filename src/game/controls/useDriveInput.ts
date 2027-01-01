import { useEffect, useRef } from 'react'

export type DriveInput = { forward: boolean; reverse: boolean; left: boolean; right: boolean; handbrake: boolean; boost: boolean }

export function useDriveInput(active = true) {
  const input = useRef<DriveInput>({ forward: false, reverse: false, left: false, right: false, handbrake: false, boost: false })
  useEffect(() => {
    const update = (event: KeyboardEvent, value: boolean) => {
      const key = event.key.toLowerCase()
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, button, select, textarea, [contenteditable="true"]')) return
      if (active && (['w', 'a', 's', 'd', ' '].includes(key) || event.key === 'Shift')) event.preventDefault()
      if (!active) { input.current = { forward: false, reverse: false, left: false, right: false, handbrake: false, boost: false }; return }
      if (key === 'w' || event.key === 'ArrowUp') input.current.forward = value
      if (key === 's' || event.key === 'ArrowDown') input.current.reverse = value
      if (key === 'a' || event.key === 'ArrowLeft') input.current.left = value
      if (key === 'd' || event.key === 'ArrowRight') input.current.right = value
      if (key === ' ') input.current.handbrake = value
      if (event.key === 'Shift') input.current.boost = value
    }
    const down = (event: KeyboardEvent) => update(event, true)
    const up = (event: KeyboardEvent) => update(event, false)
    const clear = () => { input.current = { forward: false, reverse: false, left: false, right: false, handbrake: false, boost: false } }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear) }
  }, [active])
  return input
}
