import { useState } from 'react'
import { useApi } from '../api/useApi.js'
import { isShared } from '../referrals/owners.js'
import ErrorMessage from './ErrorMessage.jsx'

// Moves the user to a colleague's team, using that team's invite code.
export default function JoinTeam({ team, onJoined }) {
  const api = useApi()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [joining, setJoining] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setJoining(true)
    try {
      onJoined(await api.joinTeam(code))
      setCode('')
    } catch (error) {
      setError(error.message)
    }
    setJoining(false)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <div>
        <h2 className="text-lg font-medium">Join another team</h2>
        <p className="mt-1 text-sm text-neutral-600" data-testid="join-warning">
          {isShared(team)
            ? 'You will leave this team. Its referrals stay here, and you will no longer see them.'
            : "Any referrals you have will move to the new team's list, where everyone on that team can see them."}
        </p>
      </div>
      <div>
        <label htmlFor="invite_code" className="mb-1 block text-sm font-medium">Invite code</label>
        <input
          id="invite_code"
          name="invite_code"
          required
          autoComplete="off"
          placeholder="ABCD-EFGH"
          className="input max-w-60 uppercase"
          data-testid="invite-code-input"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
      </div>
      <ErrorMessage testId="join-error">{error}</ErrorMessage>
      <button type="submit" disabled={joining} className="btn-primary" data-testid="join-team-button">
        Join team
      </button>
    </form>
  )
}
