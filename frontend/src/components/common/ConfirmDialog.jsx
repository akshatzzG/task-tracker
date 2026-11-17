import { useEffect } from 'react'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete task', onConfirm, onClose, isBusy = false }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <header className="modal-header"><div><h2 id="confirm-title">{title}</h2></div></header>
        <p id="confirm-message" className="confirm-copy">{message}</p>
        <footer className="modal-footer"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="button" className="button-danger" disabled={isBusy} onClick={onConfirm}>{isBusy ? 'Deleting…' : confirmLabel}</button></footer>
      </section>
    </div>
  )
}