/**
 * moveWithArrows — onKeyDown handler for a role="radiogroup" or role="tablist" of buttons.
 * Arrow keys move to the next or previous option and select it, as in a native radio group.
 * Give the selected option tabIndex={0} and the others tabIndex={-1}.
 */
export function moveWithArrows(event) {
  const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
  // Alt+Left is the browser's Back; leave shortcuts alone.
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const step = steps[event.key]
  if (!step) return

  const options = [...event.currentTarget.querySelectorAll('[role="radio"], [role="tab"]')]
  const index = options.indexOf(document.activeElement)
  if (index === -1) return

  event.preventDefault()
  const next = options[(index + step + options.length) % options.length]
  next.focus()
  next.click()
}
