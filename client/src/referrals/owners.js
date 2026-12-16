// How a team member is shown: "You", or the part of their email before the @.
export function getName(member, user) {
  return member.id === user.id ? 'You' : member.email.split('@')[0]
}

// Owners matter only once there is someone to share the work with.
export const isShared = (team) => team.members.length > 1
