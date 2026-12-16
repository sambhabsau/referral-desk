import { useSession } from '../auth/SessionProvider.jsx'
import { getName } from '../referrals/owners.js'

// Narrows the list to one person's referrals, or to those nobody has taken.
export default function OwnerFilter({ team, selected, onSelect }) {
  const { user } = useSession()
  const teammates = team.members.filter((member) => member.id !== user.id)

  return (
    <label className="flex items-center gap-2 text-sm">
      Owner
      <select
        className="input w-auto"
        data-testid="owner-filter"
        value={selected}
        onChange={(event) => onSelect(event.target.value)}
      >
        <option value="all">Everyone</option>
        <option value={user.id}>You</option>
        <option value="none">No owner</option>
        {teammates.map((member) => (
          <option key={member.id} value={member.id}>{getName(member, user)}</option>
        ))}
      </select>
    </label>
  )
}
