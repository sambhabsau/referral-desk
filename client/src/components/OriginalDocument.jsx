import { useEffect, useState } from 'react'
import { useApi } from '../api/useApi.js'
import ErrorMessage from './ErrorMessage.jsx'

// The document as it arrived, so the coordinator can check the details against it.
export default function OriginalDocument({ referral }) {
  return (
    <section className="card min-w-0">
      <h2 className="text-lg font-medium">Original document</h2>
      <p className="mb-4 text-sm break-words text-neutral-600">{referral.document_name}</p>
      {referral.document_type === 'text/plain' ? (
        <pre
          data-testid="document-text"
          tabIndex={0}
          className="max-h-[80vh] overflow-auto rounded-lg bg-neutral-50 p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap"
        >
          {referral.document_text}
        </pre>
      ) : (
        <DocumentFile id={referral.id} type={referral.document_type} name={referral.document_name} />
      )}
    </section>
  )
}

// Shows a PDF or scan. It is fetched with the login token, so a plain link to
// the API would not work.
function DocumentFile({ id, type, name }) {
  const api = useApi()
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let objectUrl = ''
    let cancelled = false
    api.getReferralFile(id)
      .then((blob) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch((error) => !cancelled && setError(error.message))
    return () => {
      cancelled = true
      URL.revokeObjectURL(objectUrl)
    }
  }, [api, id])

  if (error) return <ErrorMessage>{error}</ErrorMessage>
  if (!url) return <p className="text-sm text-neutral-600">Loading…</p>
  return (
    <div data-testid="document-file" className="space-y-3">
      {type === 'application/pdf' ? (
        // The part after # hides the page thumbnails and fits the page to the width.
        <iframe
          src={`${url}#navpanes=0&view=FitH`}
          title={name}
          className="h-[80vh] w-full rounded-lg border border-neutral-200"
        />
      ) : (
        <img src={url} alt={`Scan of ${name}`} className="w-full rounded-lg border border-neutral-200" />
      )}
      <a href={url} target="_blank" rel="noreferrer" className="text-sm text-indigo-600">Open in a new tab</a>
    </div>
  )
}
