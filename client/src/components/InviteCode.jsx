import { useSession } from '../auth/SessionProvider.jsx'
import ConfirmButton from './ConfirmButton.jsx'

// The code that colleagues use to join. Only the team lead can change it.
export default function InviteCode({ team, busy, onChangeCode }) {
  const { user } = useSession()

  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-medium">Invite a colleague</h2>
      <p className="text-sm text-neutral-600">
        Give them this code. They sign up, open this page, and enter it. Anyone with the code can join and see
        every referral, so share it only with your team.
      </p>
      <p className="font-mono text-xl tracking-wider" data-testid="invite-code">{team.invite_code}</p>
      {team.lead_id === user.id && (
        <ConfirmButton
          label="Change code"
          warning="The current code will stop working."
          confirmLabel="Confirm new code"
          busy={busy}
          onConfirm={onChangeCode}
          testId="change-code"
          confirmTestId="confirm-change-code"
        />
      )}
    </section>
  )
}
