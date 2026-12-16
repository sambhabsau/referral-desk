import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../api/useApi.js'
import ConfirmButton from '../components/ConfirmButton.jsx'
import DetailsForm from '../components/DetailsForm.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import MarkReady from '../components/MarkReady.jsx'
import MissingList from '../components/MissingList.jsx'
import OriginalDocument from '../components/OriginalDocument.jsx'
import OwnerPicker from '../components/OwnerPicker.jsx'
import RequestMessage from '../components/RequestMessage.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { getChanges, getUnusedLabels, toFormValues } from '../referrals/fields.js'
import { isShared } from '../referrals/owners.js'

export default function ReferralPage() {
  const { id } = useParams()
  const api = useApi()
  const navigate = useNavigate()
  const [referral, setReferral] = useState(null) // as saved on the server
  const [team, setTeam] = useState(null)
  const [values, setValues] = useState({}) // what is typed in the form
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function showReferral(saved) {
    setReferral(saved)
    setValues(toFormValues(saved))
  }

  useEffect(() => {
    let cancelled = false // true if the user has moved on before the reply
    setReferral(null)
    setError('')
    Promise.all([api.getReferral(id), api.getTeam()])
      .then(([saved, team]) => {
        if (cancelled) return
        setTeam(team)
        showReferral(saved)
      })
      .catch((error) => !cancelled && setError(error.message))
    return () => { cancelled = true }
  }, [api, id])

  // Runs one action at a time, showing any error it causes.
  async function run(action) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (error) {
      setError(error.message)
    }
    setBusy(false)
  }

  if (!referral) {
    return (
      <div className="space-y-4">
        <BackLink />
        {error ? <ErrorMessage>{error}</ErrorMessage> : <p className="text-neutral-600">Loading…</p>}
      </div>
    )
  }

  const changes = getChanges(referral, values)
  const hasUnsavedEdits = Object.keys(changes).length > 0

  const save = () => run(async () => {
    if (!hasUnsavedEdits) return setNotice('There are no changes to save.')
    const saved = await api.updateReferral(id, changes)
    showReferral(saved)
    const unused = getUnusedLabels(changes, saved)
    setNotice(unused.length > 0 ? `Saved, but still missing: ${unused.join(', ')}.` : 'Changes saved.')
  })
  // Takes only the owner from the reply, so typed but unsaved details are kept.
  const changeOwner = (ownerId) => run(async () => {
    const { owner } = await api.setReferralOwner(id, ownerId)
    setReferral((current) => ({ ...current, owner }))
  })
  const markReady = () => run(async () => showReferral(await api.markReferralReady(id)))
  const remove = () => run(async () => {
    await api.deleteReferral(id)
    navigate('/app/referrals', { replace: true })
  })

  return (
    <div className="space-y-6">
      <BackLink />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="mb-2 text-2xl font-semibold tracking-tight break-words">
            {referral.patient_name ?? 'Unknown patient'}
          </h1>
          <div className="flex flex-wrap items-center gap-4">
            <StatusBadge status={referral.status} testId="referral-status" />
            {isShared(team) && (
              <OwnerPicker team={team} owner={referral.owner} busy={busy} onChange={changeOwner} />
            )}
          </div>
        </div>
        <MarkReady referral={referral} hasUnsavedEdits={hasUnsavedEdits} busy={busy} onClick={markReady} />
      </div>

      <ErrorMessage>{error}</ErrorMessage>
      <MissingList fields={referral.missing_fields} />
      <RequestMessage referral={referral} />

      {/* Side by side on wide screens, stacked on narrow ones. */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <DetailsForm
          values={values}
          missingFields={referral.missing_fields}
          extractedBy={referral.extracted_by}
          busy={busy}
          notice={notice}
          onChange={(name, value) => {
            setNotice('')
            setValues((current) => ({ ...current, [name]: value }))
          }}
          onSave={save}
        />
        <OriginalDocument referral={referral} />
      </div>

      <ConfirmButton
        label="Delete"
        warning="This cannot be undone."
        confirmLabel="Confirm delete"
        busy={busy}
        onConfirm={remove}
        testId="delete-referral"
        confirmTestId="confirm-delete"
      />
    </div>
  )
}

function BackLink() {
  return <Link to="/app/referrals" className="text-sm text-indigo-600">Back to referrals</Link>
}
