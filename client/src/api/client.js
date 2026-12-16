// The only file that talks to the backend. Every call here matches an endpoint
// in docs/api-contract.md.

const API_URL = 'http://localhost:3001'

// `code` is the contract's short error code, such as "unauthorized".
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

async function request(method, path, { token, body, asFile } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError(
      'unreachable',
      'Cannot reach the Referral Desk server. Check that it is running, then try again.',
    )
  }

  if (asFile && response.ok) return response.blob()

  // Deleting returns no body, so there may be nothing to read.
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.error, data?.message ?? 'Something went wrong. Please try again.')
  }
  return data
}

// Auth
export const signup = (email, password) =>
  request('POST', '/auth/signup', { body: { email, password } })
export const login = (email, password) =>
  request('POST', '/auth/login', { body: { email, password } })
export const getMe = (token) => request('GET', '/auth/me', { token })

// Whether AI extraction can be used
export const getExtraction = (token) => request('GET', '/extraction', { token })

// Team
export const getTeam = (token) => request('GET', '/team', { token })
export const joinTeam = (token, inviteCode) =>
  request('POST', '/team/join', { token, body: { invite_code: inviteCode } })
export const changeInviteCode = (token) => request('POST', '/team/invite-code', { token })
export const removeMember = (token, userId) =>
  request('DELETE', `/team/members/${encodeURIComponent(userId)}`, { token })

// Referrals
export const listReferrals = (token) => request('GET', '/referrals', { token })
export const getReferral = (token, id) => request('GET', referralPath(id), { token })
export const getReferralFile = (token, id) =>
  request('GET', `${referralPath(id)}/file`, { token, asFile: true })
export const createReferral = (token, referral) =>
  request('POST', '/referrals', { token, body: referral })
export const updateReferral = (token, id, changes) =>
  request('PUT', referralPath(id), { token, body: changes })
export const setReferralOwner = (token, id, ownerId) =>
  request('PUT', `${referralPath(id)}/owner`, { token, body: { owner_id: ownerId } })
export const markReferralReady = (token, id) =>
  request('POST', `${referralPath(id)}/ready`, { token })
export const deleteReferral = (token, id) => request('DELETE', referralPath(id), { token })

function referralPath(id) {
  return `/referrals/${encodeURIComponent(id)}`
}
