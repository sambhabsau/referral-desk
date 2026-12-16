import { useSession } from '../auth/SessionProvider.jsx'
import { isShared } from '../referrals/owners.js'
import ConfirmButton from './ConfirmButton.jsx'

// Who is on the team. The lead can remove anyone, and anyone can leave.
export default function TeamMembers({ team, busy, onRemove, onLeave }) {
  const { user } = useSession()
  const isLead = team.lead_id === user.id

  return (
    <section className="card">
      <h2 className="text-lg font-medium">People who share your referral list</h2>
      <ul className="mt-3 divide-y divide-neutral-200 text-sm" data-testid="team-members">
        {team.members.map((member) => {
          const isMe = member.id === user.id
          return (
            <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0 break-words">
                {member.email}{isMe && ' (you)'}
                {member.id === team.lead_id && <span className="text-neutral-600">, team lead</span>}
              </span>
              {isMe && isShared(team) && (
                <ConfirmButton
                  label="Leave team"
                  warning={`You will no longer see this team's referrals.${isLead ? ' Someone else will become the lead.' : ''}`}
                  confirmLabel="Confirm leaving"
                  busy={busy}
                  onConfirm={() => onLeave(member)}
                  testId="leave-team"
                  confirmTestId="confirm-leave"
                />
              )}
              {!isMe && isLead && (
                <ConfirmButton
                  label="Remove"
                  warning="They will no longer see this list, and the invite code will change."
                  confirmLabel="Confirm removal"
                  busy={busy}
                  onConfirm={() => onRemove(member)}
                  testId="remove-member"
                  confirmTestId="confirm-remove"
                />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
