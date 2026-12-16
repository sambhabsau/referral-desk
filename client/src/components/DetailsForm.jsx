import { FIELDS } from '../referrals/fields.js'
import ExtractionNote from './ExtractionNote.jsx'

// The nine editable details. `missingFields` comes from the saved referral, so a
// detail stays marked as missing until it is saved.
export default function DetailsForm({ values, missingFields, extractedBy, busy, notice, onChange, onSave }) {
  function handleSubmit(event) {
    event.preventDefault()
    onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="card min-w-0">
      <h2 className="text-lg font-medium">Details</h2>
      <ExtractionNote extractedBy={extractedBy} />
      <fieldset disabled={busy} className="space-y-4">
        {FIELDS.map(({ name, label, type = 'text' }) => {
          const isMissing = missingFields.includes(name)
          return (
            <div key={name}>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor={name} className="text-sm font-medium">{label}</label>
                {isMissing && (
                  <span id={`${name}-missing`} className="rounded bg-amber-100 px-2 text-xs font-medium text-amber-900">
                    Missing
                  </span>
                )}
              </div>
              {/* A date input uses YYYY-MM-DD text as is, so the day never
                  shifts with the timezone. */}
              <input
                id={name}
                name={name}
                type={type}
                max={type === 'date' ? '9999-12-31' : undefined}
                aria-describedby={isMissing ? `${name}-missing` : undefined}
                className={`input ${isMissing ? 'border-amber-500' : ''}`}
                value={values[name]}
                onChange={(event) => onChange(name, event.target.value)}
              />
            </div>
          )
        })}
        <div className="flex items-center gap-4">
          <button type="submit" className="btn-primary" data-testid="save-details">Save</button>
          <p role="status" className="text-sm text-neutral-600">{notice}</p>
        </div>
      </fieldset>
    </form>
  )
}
