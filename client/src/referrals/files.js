// Reads the file a coordinator chooses on the add page.

const MAX_BYTES = 5 * 1024 * 1024 // the contract's limit

// PDFs and scans, which only AI extraction can read.
const SCAN_TYPES = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }

export const TEXT_ACCEPT = '.txt,text/plain'
export const ALL_ACCEPT = `${TEXT_ACCEPT},.pdf,.png,.jpg,.jpeg`

// Returns the document fields for the API, or throws an Error to show the user.
export async function readDocumentFile(file, aiAvailable) {
  const extension = file.name.toLowerCase().split('.').pop()
  if (extension === 'txt') {
    return { document_name: file.name, document_text: await file.text() }
  }

  const mediaType = SCAN_TYPES[extension]
  if (!mediaType) {
    throw new Error(aiAvailable ? 'Choose a .txt, PDF, PNG or JPEG file.' : 'Choose a text file ending in .txt.')
  }
  if (!aiAvailable) throw new Error('PDFs and scans need AI extraction, which is not available. Choose a .txt file.')
  if (file.size > MAX_BYTES) throw new Error('That file is too large. The limit is 5 MB.')
  return {
    document_name: file.name,
    document_file: { media_type: mediaType, data: await toBase64(file) },
  }
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    // The result looks like "data:application/pdf;base64,JVBERi0...".
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(new Error('That file could not be read. Please try again.'))
    reader.readAsDataURL(file)
  })
}
