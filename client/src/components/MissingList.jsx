import { FIELDS } from '../referrals/fields.js'

// Names every missing detail. Shows nothing when the referral is complete.
export default function MissingList({ fields }) {
  if (fields.length === 0) return null
  return (
    <section data-testid="missing-list" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <h2 className="text-sm font-medium">Missing information</h2>
      <ul className="mt-2 list-inside list-disc text-sm">
        {FIELDS.filter(({ name }) => fields.includes(name)).map(({ name, label }) => (
          <li key={name}>{label}</li>
        ))}
      </ul>
    </section>
  )
}
