// Decides how a referral document is read: by AI when it is set up, otherwise
// by matching labels. Returns { details, extracted_by }.
const { isAiAvailable, readTextWithAi, readFileWithAi } = require('./ai');
const { ApiError } = require('./errors');
const { extractDetails } = require('./extract');

// Logs what went wrong. A SyntaxError can quote the answer, which holds patient
// details, so its message is left out.
function logFailure(error) {
  const reason = error instanceof SyntaxError ? 'the answer was not valid JSON' : error.message;
  console.error(`AI extraction failed: ${reason}`);
}

// Text can always be read, so if the AI fails we fall back to labels.
async function readText(text) {
  if (await isAiAvailable()) {
    try {
      return { details: await readTextWithAi(text), extracted_by: 'ai' };
    } catch (error) {
      logFailure(error);
    }
  }
  return { details: extractDetails(text), extracted_by: 'labels' };
}

// PDFs and scans have no text to match labels in, so they need the AI.
async function readFile(file) {
  if (!(await isAiAvailable())) {
    throw new ApiError(
      503, 'ai_unavailable', 'PDFs and scans need AI extraction, which is not available. Paste the text instead.'
    );
  }
  try {
    return { details: await readFileWithAi(file), extracted_by: 'ai' };
  } catch (error) {
    logFailure(error);
    throw new ApiError(
      502, 'extraction_failed', 'The document could not be read. Try again, or paste its text instead.'
    );
  }
}

module.exports = { readText, readFile };
