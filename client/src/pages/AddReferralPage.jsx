import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApi } from '../api/useApi.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { ALL_ACCEPT, readDocumentFile, TEXT_ACCEPT } from '../referrals/files.js'
import { COMPLETE_SAMPLE, LETTER_SAMPLE, SAMPLE_WITH_GAPS } from '../referrals/samples.js'

export default function AddReferralPage() {
  const api = useApi()
  const navigate = useNavigate()
  const [form, setForm] = useState({ document_name: '', document_text: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [aiAvailable, setAiAvailable] = useState(false)

  // If this check fails, the page simply offers text only.
  useEffect(() => {
    let cancelled = false
    api.getExtraction()
      .then(({ ai_available }) => !cancelled && setAiAvailable(ai_available))
      .catch(() => {})
    return () => { cancelled = true }
  }, [api])

  function fillForm(document) {
    setError('')
    setForm(document)
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleFile(event) {
    const file = event.target.files[0]
    if (!file) return
    try {
      fillForm(await readDocumentFile(file, aiAvailable))
    } catch (error) {
      setError(error.message)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const referral = await api.createReferral(form)
      navigate(`/app/referrals/${referral.id}`)
    } catch (error) {
      setError(error.message)
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/app/referrals" className="text-sm text-indigo-600">Back to referrals</Link>
      <h1 className="text-2xl font-semibold tracking-tight">Add a referral</h1>
      <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
        Demo only. Do not enter real patient information.
      </p>
      {aiAvailable && (
        <p className="text-sm text-neutral-600" data-testid="ai-notice">
          AI extraction is on. Saving sends the document to the Claude API, an outside service, to be read.
        </p>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium">Try a made-up referral</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary"
              data-testid="sample-complete"
              onClick={() => fillForm(COMPLETE_SAMPLE)}
            >
              Complete sample
            </button>
            <button
              type="button"
              className="btn-secondary"
              data-testid="sample-missing"
              onClick={() => fillForm(SAMPLE_WITH_GAPS)}
            >
              Sample with gaps
            </button>
            {aiAvailable && (
              <button
                type="button"
                className="btn-secondary"
                data-testid="sample-letter"
                onClick={() => fillForm(LETTER_SAMPLE)}
              >
                Free-form letter
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="document_file" className="mb-1 block text-sm font-medium">
            {aiAvailable ? 'Choose a text file, PDF or scan' : 'Choose a text file'}
          </label>
          <input
            id="document_file"
            type="file"
            accept={aiAvailable ? ALL_ACCEPT : TEXT_ACCEPT}
            className="input file:mr-3 file:cursor-pointer file:rounded file:border file:border-solid file:border-neutral-300 file:bg-neutral-100 file:px-3 file:py-1 file:text-sm file:font-medium"
            data-testid="document-file-input"
            // Forget the last file, so choosing the same one again still works.
            onClick={(event) => { event.target.value = '' }}
            onChange={handleFile}
          />
        </div>

        <div>
          <label htmlFor="document_name" className="mb-1 block text-sm font-medium">Document name</label>
          <input
            id="document_name"
            name="document_name"
            required
            className="input"
            data-testid="document-name-input"
            value={form.document_name}
            onChange={handleChange}
          />
        </div>

        {form.document_file ? (
          <div className="flex flex-wrap items-center gap-3 text-sm" data-testid="file-ready">
            <p>This file will be read by AI when you save.</p>
            <button
              type="button"
              className="btn-secondary"
              data-testid="remove-file"
              onClick={() => fillForm({ document_name: '', document_text: '' })}
            >
              Enter text instead
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="document_text" className="mb-1 block text-sm font-medium">Document text</label>
            <p id="text-hint" className="mb-2 text-sm text-neutral-600">
              {aiAvailable
                ? 'Paste any referral, including a free-form letter.'
                : 'Details are found by their labels, one per line, such as “Member ID: ABC-123”.'}
            </p>
            <textarea
              id="document_text"
              name="document_text"
              aria-describedby="text-hint"
              required
              rows={14}
              className="input font-mono"
              data-testid="document-text-input"
              value={form.document_text}
              onChange={handleChange}
            />
          </div>
        )}

        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary" data-testid="save-referral">
            Save
          </button>
          <p role="status" className="text-sm text-neutral-600">
            {saving && aiAvailable && 'Reading the document. This can take a minute…'}
          </p>
        </div>
      </form>
    </div>
  )
}
