import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../api/useApi.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OwnerFilter from '../components/OwnerFilter.jsx'
import ReferralRow from '../components/ReferralRow.jsx'
import StatusFilters from '../components/StatusFilters.jsx'
import { isShared } from '../referrals/owners.js'

export default function ReferralListPage() {
  const api = useApi()
  const [data, setData] = useState(null) // { referrals, team }, null until loaded
  const [status, setStatus] = useState('all')
  const [owner, setOwner] = useState('all') // a member's id, "none" or "all"
  const [error, setError] = useState('')

  // Loads the list, and again whenever the user comes back to this tab, so that
  // it shows what teammates have done meanwhile.
  useEffect(() => {
    async function load() {
      try {
        const [{ referrals }, team] = await Promise.all([api.listReferrals(), api.getTeam()])
        setData({ referrals, team })
        setError('')
      } catch (error) {
        setError(error.message)
      }
    }
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [api])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Referrals</h1>
        <Link to="/app/referrals/new" className="btn-primary" data-testid="add-referral-button">
          Add referral
        </Link>
      </div>

      <ErrorMessage>{error}</ErrorMessage>
      {!error && !data && <p className="text-neutral-600">Loading…</p>}
      {data?.referrals.length === 0 && <EmptyState />}
      {data?.referrals.length > 0 && (
        <FilteredList {...data} status={status} onStatus={setStatus} owner={owner} onOwner={setOwner} />
      )}
    </div>
  )
}

function FilteredList({ referrals, team, status, onStatus, owner, onOwner }) {
  // Ignore the owner filter if that person has since left the team.
  const canFilter = isShared(team) && (owner === 'none' || team.members.some((member) => member.id === owner))
  const activeOwner = canFilter ? owner : 'all'
  const owned = referrals.filter(
    (referral) => activeOwner === 'all' || (referral.owner?.id ?? 'none') === activeOwner,
  )
  // The backend already sends the newest first.
  const shown = owned.filter((referral) => status === 'all' || referral.status === status)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <StatusFilters referrals={owned} selected={status} onSelect={onStatus} />
        {isShared(team) && <OwnerFilter team={team} selected={activeOwner} onSelect={onOwner} />}
      </div>
      {shown.length === 0 ? (
        <p className="card text-sm text-neutral-600">No referrals match.</p>
      ) : (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {shown.map((referral) => (
            <li key={referral.id}>
              <ReferralRow referral={referral} showOwner={isShared(team)} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function EmptyState() {
  return (
    <div className="card py-16 text-center" data-testid="empty-state">
      <h2 className="text-lg font-medium">No referrals yet</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Paste a referral document, or start with one of the samples.
      </p>
      <p className="mt-1 text-sm text-neutral-600">
        Joining a colleague? <Link to="/app/team" className="font-medium text-indigo-600">Enter their invite code</Link>.
      </p>
    </div>
  )
}
