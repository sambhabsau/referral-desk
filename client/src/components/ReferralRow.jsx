import { Link } from 'react-router-dom'
import { useSession } from '../auth/SessionProvider.jsx'
import { getName } from '../referrals/owners.js'
import StatusBadge from './StatusBadge.jsx'

// One referral in the list. The whole row is a link to its page.
export default function ReferralRow({ referral, showOwner }) {
  const { user } = useSession()
  const missingCount = referral.missing_fields.length

  return (
    <Link
      to={`/app/referrals/${referral.id}`}
      data-testid="referral-row"
      className={`grid gap-x-4 gap-y-3 px-6 py-4 text-sm hover:bg-neutral-50 sm:grid-cols-2 ${
        showOwner ? 'lg:grid-cols-[1.2fr_1.2fr_1.2fr_1fr_0.8fr_0.8fr]' : 'lg:grid-cols-[1.2fr_1.2fr_1.2fr_1fr_0.8fr]'
      }`}
    >
      <Cell label="Patient">
        <span className="font-medium">{referral.patient_name ?? 'Unknown patient'}</span>
      </Cell>
      <Cell label="Payer">{referral.payer ?? 'Missing'}</Cell>
      <Cell label="Procedure">{referral.procedure_ordered ?? 'Missing'}</Cell>
      <Cell label="Status"><StatusBadge status={referral.status} /></Cell>
      <Cell label="Missing details">{missingCount === 0 ? 'None' : `${missingCount} missing`}</Cell>
      {showOwner && <Cell label="Owner">{referral.owner ? getName(referral.owner, user) : 'No owner'}</Cell>}
    </Link>
  )
}

function Cell({ label, children }) {
  return (
    <span className="min-w-0 break-words">
      <span className="mb-1 block text-xs text-neutral-500">{label}</span>
      {children}
    </span>
  )
}
