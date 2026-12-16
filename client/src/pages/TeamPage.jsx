import { useEffect, useState } from 'react'
import { useApi } from '../api/useApi.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import InviteCode from '../components/InviteCode.jsx'
import JoinTeam from '../components/JoinTeam.jsx'
import TeamMembers from '../components/TeamMembers.jsx'

export default function TeamPage() {
  const api = useApi()
  const [team, setTeam] = useState(null) // null until loaded
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    api.getTeam().then(setTeam).catch((error) => setError(error.message))
  }, [api])

  // Runs one action, then shows the team as it is now and what happened.
  async function run(action, done) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(done)
    } catch (error) {
      setError(error.message)
    }
    await api.getTeam().then(setTeam).catch((error) => setError(error.message))
    setBusy(false)
  }

  const changeCode = () => run(() => api.changeInviteCode(), 'The invite code has changed.')
  const remove = (member) =>
    run(() => api.removeMember(member.id), `${member.email} has been removed, and the invite code has changed.`)
  const leave = (member) =>
    run(() => api.removeMember(member.id), 'You have left the team, and now have an empty one of your own.')

  function showNewTeam(joined) {
    setError('')
    setNotice(joined.invite_code === team.invite_code ? 'You are already on this team.' : 'You have joined the team.')
    setTeam(joined)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
      <ErrorMessage testId="team-error">{error}</ErrorMessage>
      {!error && !team && <p className="text-neutral-600">Loading…</p>}
      <p role="status" data-testid="team-notice" className="text-sm text-green-800 empty:hidden">{notice}</p>
      {team && (
        <>
          <TeamMembers team={team} busy={busy} onRemove={remove} onLeave={leave} />
          <InviteCode team={team} busy={busy} onChangeCode={changeCode} />
          <JoinTeam team={team} onJoined={showNewTeam} />
        </>
      )}
    </div>
  )
}
