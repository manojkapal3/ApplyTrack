import { useEffect, useRef } from 'react'

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function useDialogAccessibility({ onClose, canClose = true, isOpen = true }) {
  const dialogRef = useRef(null)
  const previousFocusRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const canCloseRef = useRef(canClose)

  useEffect(() => {
    onCloseRef.current = onClose
    canCloseRef.current = canClose
  }, [onClose, canClose])

  useEffect(() => {
    if (!isOpen) return undefined

    const dialog = dialogRef.current
    if (!dialog) return undefined

    previousFocusRef.current = document.activeElement
    const focusableElements = dialog.querySelectorAll(focusableSelector)
    const initialFocus = dialog.querySelector('[data-dialog-initial-focus]') || focusableElements[0]
    const focusTarget = initialFocus || dialog
    focusTarget.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (canCloseRef.current) onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const currentFocusableElements = dialog.querySelectorAll(focusableSelector)
      const first = currentFocusableElements[0]
      const last = currentFocusableElements[currentFocusableElements.length - 1]

      if (!first) {
        event.preventDefault()
        dialog.focus()
      } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      const previousFocus = previousFocusRef.current
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
    }
  }, [isOpen])

  return dialogRef
}

export default useDialogAccessibility
