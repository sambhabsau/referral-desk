import { useSession } from '../auth/SessionProvider.jsx'
import { getName } from '../referrals/owners.js'

// Chooses who looks after a referral. It saves as soon as it is changed.
export default function OwnerPicker({ team, owner, busy, onChange }) {
  const { user } = useSession()

  return (
    <label className="flex items-center gap-2 text-sm">
      Owner
      <select
        className="input w-auto"
        data-testid="owner-picker"
        disabled={busy}
        value={owner?.id ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
      >
        <option value="">No owner</option>
        {team.members.map((member) => (
          <option key={member.id} value={member.id}>{getName(member, user)}</option>
        ))}
      </select>
    </label>
  )
}
