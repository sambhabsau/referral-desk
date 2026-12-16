import { useMemo } from 'react'
import { useSession } from '../auth/SessionProvider.jsx'
import * as client from './client.js'

// Gives pages the backend calls with the current token already filled in.
// If the backend says the session has ended, the user is signed out.
export function useApi() {
  const { accessToken, endSession } = useSession()

  return useMemo(() => {
    const withSession = (call) => async (...args) => {
      try {
        return await call(accessToken, ...args)
      } catch (error) {
        if (error.code === 'unauthorized') endSession(accessToken)
        throw error
      }
    }

    return {
      getExtraction: withSession(client.getExtraction),
      getTeam: withSession(client.getTeam),
      joinTeam: withSession(client.joinTeam),
      changeInviteCode: withSession(client.changeInviteCode),
      removeMember: withSession(client.removeMember),
      listReferrals: withSession(client.listReferrals),
      getReferral: withSession(client.getReferral),
      getReferralFile: withSession(client.getReferralFile),
      createReferral: withSession(client.createReferral),
      updateReferral: withSession(client.updateReferral),
      setReferralOwner: withSession(client.setReferralOwner),
      markReferralReady: withSession(client.markReferralReady),
      deleteReferral: withSession(client.deleteReferral),
    }
  }, [accessToken, endSession])
}
