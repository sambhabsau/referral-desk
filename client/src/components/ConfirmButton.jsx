import { useState } from 'react'

// A button for things that cannot be undone. It says what will happen and asks
// again on the page before doing it.
export default function ConfirmButton({ label, warning, confirmLabel, busy, onConfirm, testId, confirmTestId }) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn-secondary text-red-700"
        data-testid={testId}
        disabled={busy}
        onClick={() => setConfirming(true)}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm">{warning}</p>
      <div className="flex gap-3">
        <button
          type="button"
          className="btn-danger"
          data-testid={confirmTestId}
          disabled={busy}
          onClick={() => {
            setConfirming(false)
            onConfirm()
          }}
        >
          {confirmLabel}
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => setConfirming(false)}>
          Cancel
        </button>
      </div>
    </div>
  )
}
