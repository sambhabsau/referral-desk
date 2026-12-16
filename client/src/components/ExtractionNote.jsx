// Says how the details were found, because each way goes wrong differently.
export default function ExtractionNote({ extractedBy }) {
  return (
    <p data-testid="extraction-note" className="mt-1 mb-4 text-sm text-neutral-600">
      {extractedBy === 'ai'
        ? 'Read by AI, which can make mistakes. Check each one against the original.'
        : 'Found by matching labels in the text. Check each one against the original.'}
    </p>
  )
}
