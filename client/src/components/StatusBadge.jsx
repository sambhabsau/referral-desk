import { STATUS_LABELS } from '../referrals/fields.js'

const COLOURS = {
  needs_info: 'bg-amber-100 text-amber-900',
  ready_for_review: 'bg-indigo-100 text-indigo-900',
  ready_to_schedule: 'bg-green-100 text-green-900',
}

export default function StatusBadge({ status, testId }) {
  return (
    <span
      data-testid={testId}
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${COLOURS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
