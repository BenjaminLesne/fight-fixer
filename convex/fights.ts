import { v } from 'convex/values'
import { mutation } from './_generated/server'

export const createFight = mutation({
  args: {
    name: v.string(),
    date: v.number(),
    participants: v.array(
      v.object({
        type: v.union(v.literal('user'), v.literal('contact')),
        id: v.string(),
      })
    ),
    facts: v.string(),
    myPov: v.string(),
    partnerPov: v.string(),
    intensity: v.number(),
    seriousness: v.number(),
    conclusion: v.string(),
    fixed: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')

    const now = Date.now()
    const userId = identity.subject

    const fightId = await ctx.db.insert('fights', {
      name: args.name,
      date: args.date,
      createdBy: userId,
      createdAt: now,
    })

    for (const participant of args.participants) {
      await ctx.db.insert('fightParticipants', {
        fightId,
        participantType: participant.type,
        participantId: participant.id,
      })
    }

    await ctx.db.insert('fightResponses', {
      fightId,
      responderId: userId,
      facts: args.facts,
      myPov: args.myPov,
      partnerPov: args.partnerPov,
      intensity: args.intensity,
      seriousness: args.seriousness,
      conclusion: args.conclusion,
      fixed: args.fixed,
      createdAt: now,
      updatedAt: now,
    })

    return fightId
  },
})
