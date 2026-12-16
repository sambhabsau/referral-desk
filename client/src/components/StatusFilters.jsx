import { STATUS_LABELS } from '../referrals/fields.js'

const FILTERS = [['all', 'All'], ...Object.entries(STATUS_LABELS)]

// The row of filter buttons above the list, each with a count.
export default function StatusFilters({ referrals, selected, onSelect }) {
  const count = (filter) =>
    filter === 'all'
      ? referrals.length
      : referrals.filter((referral) => referral.status === filter).length

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
      {FILTERS.map(([filter, label]) => (
        <button
          key={filter}
          type="button"
          data-testid={`filter-${filter}`}
          aria-pressed={filter === selected}
          onClick={() => onSelect(filter)}
          className={`rounded-full border px-3 py-1.5 text-sm ${
            filter === selected
              ? 'border-neutral-900 bg-neutral-900 text-white'
              : 'border-neutral-300 bg-white hover:bg-neutral-50'
          }`}
        >
          {label} ({count(filter)})
        </button>
      ))}
    </div>
  )
}
