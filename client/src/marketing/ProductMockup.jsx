import StatusBadge from '../components/StatusBadge.jsx'

const DETAILS = [
  ['Patient name', 'Grace Whitfield'],
  ['Payer', 'Quillmoor Mutual PPO'],
  ['Member ID', null],
  ['Procedure ordered', 'Upper endoscopy'],
]

const DOCUMENT = `REFERRAL FORM

Patient name: Grace Whitfield
Payer: Quillmoor Mutual PPO
Member ID: not provided
Procedure ordered: Upper endoscopy`

// A drawing of the referral page for the landing page. The patient is made up.
export default function ProductMockup() {
  return (
    <div aria-hidden="true" className="mx-auto mt-16 max-w-4xl rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-left shadow-xl sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-semibold tracking-tight">Grace Whitfield</span>
        <StatusBadge status="needs_info" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          {DETAILS.map(([label, value]) => (
            <div key={label} className="text-sm">
              <span className="text-xs text-neutral-500">{label}</span>
              <div className={`mt-1 rounded-lg border px-3 py-2 ${value ? 'border-neutral-200' : 'border-amber-500 bg-amber-50 text-amber-900'}`}>
                {value ?? 'Missing'}
              </div>
            </div>
          ))}
        </div>
        <pre className="card font-mono text-xs leading-loose whitespace-pre-wrap text-neutral-600">{DOCUMENT}</pre>
      </div>
    </div>
  )
}
