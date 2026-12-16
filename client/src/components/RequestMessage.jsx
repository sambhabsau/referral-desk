import { useRef, useState } from 'react'
import { useSession } from '../auth/SessionProvider.jsx'
import { draftRequestMessage } from '../referrals/requestMessage.js'

// Offers a drafted message asking for the missing details. Nothing is sent from
// here: the coordinator copies the text into their own email or fax.
export default function RequestMessage({ referral }) {
  const { user } = useSession()
  const [open, setOpen] = useState(false)

  if (referral.missing_fields.length === 0) return null

  if (!open) {
    return (
      <button type="button" className="btn-secondary" data-testid="draft-message-button" onClick={() => setOpen(true)}>
        Draft message
      </button>
    )
  }

  // The key starts a fresh draft when a saved change alters the message.
  const draft = draftRequestMessage(referral, user.email)
  return <Draft key={draft} draft={draft} onClose={() => setOpen(false)} />
}

function Draft({ draft, onClose }) {
  const [text, setText] = useState(draft)
  const [status, setStatus] = useState('')
  const textarea = useRef(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied.')
    } catch {
      // Some browsers block copying, so select the text for the user instead.
      textarea.current.select()
      setStatus('Could not copy. The text is selected, so press Ctrl+C or Cmd+C.')
    }
  }

  return (
    <section className="card">
      <label htmlFor="request_message" className="text-lg font-medium">Message to the referring office</label>
      <p className="mb-4 text-sm text-neutral-600">
        Edit it if you need to, then copy it into your email or fax. Referral Desk does not send it.
      </p>
      <textarea
        id="request_message"
        ref={textarea}
        rows={14}
        className="input"
        data-testid="request-message"
        value={text}
        onChange={(event) => {
          setStatus('')
          setText(event.target.value)
        }}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" data-testid="copy-message-button" onClick={copy}>
          Copy message
        </button>
        <button type="button" className="btn-secondary" data-testid="close-message-button" onClick={onClose}>
          Close
        </button>
        <p role="status" data-testid="copy-status" className="text-sm text-neutral-600">{status}</p>
      </div>
    </section>
  )
}
