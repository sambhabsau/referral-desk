// The button that finishes a referral, with the reason when it cannot be used.
export default function MarkReady({ referral, hasUnsavedEdits, busy, onClick }) {
  if (referral.status === 'ready_to_schedule') return null

  let reason = ''
  if (hasUnsavedEdits) reason = 'Save your changes first.'
  else if (referral.missing_fields.length > 0) reason = 'Fill in the missing details first.'

  return (
    <div className="sm:text-right">
      <button
        type="button"
        className="btn-primary"
        data-testid="mark-ready-button"
        disabled={busy || reason !== ''}
        aria-describedby="mark-ready-reason"
        onClick={onClick}
      >
        Mark ready to schedule
      </button>
      <p id="mark-ready-reason" className="mt-1 text-sm text-neutral-600">{reason}</p>
    </div>
  )
}
