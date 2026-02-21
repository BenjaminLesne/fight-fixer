import { v } from 'convex/values'
import { mutation, query } from './_generated/server'
import type { Id } from './_generated/dataModel'
import { authComponent } from './auth'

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

export const getMyFights = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')
    const userId = identity.subject

    // Fights created by user
    const createdFights = await ctx.db
      .query('fights')
      .withIndex('by_createdBy', (q) => q.eq('createdBy', userId))
      .collect()

    // Fights where user is a participant
    const participations = await ctx.db
      .query('fightParticipants')
      .withIndex('by_participantId', (q) => q.eq('participantId', userId))
      .collect()

    const createdFightIds = new Set(createdFights.map((f) => f._id))
    const participantFights = await Promise.all(
      participations
        .filter((p) => !createdFightIds.has(p.fightId))
        .map((p) => ctx.db.get(p.fightId))
    )

    const allFights = [
      ...createdFights,
      ...participantFights.filter((f): f is NonNullable<typeof f> => f !== null),
    ]
    allFights.sort((a, b) => b.date - a.date)

    return await Promise.all(
      allFights.map(async (fight) => {
        // Get participants
        const participants = await ctx.db
          .query('fightParticipants')
          .withIndex('by_fightId', (q) => q.eq('fightId', fight._id))
          .collect()

        const participantNames = await Promise.all(
          participants.map(async (p) => {
            if (p.participantType === 'contact') {
              const contact = await ctx.db.get(
                p.participantId as Id<'contacts'>
              )
              return contact?.name ?? 'Unknown Contact'
            }
            const user = await authComponent.getAnyUserById(ctx, p.participantId)
            return user?.name ?? 'Unknown User'
          })
        )

        // Get creator's response for intensity/fixed
        const responses = await ctx.db
          .query('fightResponses')
          .withIndex('by_fightId', (q) => q.eq('fightId', fight._id))
          .collect()
        const creatorResponse = responses.find(
          (r) => r.responderId === fight.createdBy
        )

        return {
          _id: fight._id,
          name: fight.name,
          date: fight.date,
          participantNames,
          intensity: creatorResponse?.intensity ?? null,
          fixed: creatorResponse?.fixed ?? null,
        }
      })
    )
  },
})

export const updateResponse = mutation({
  args: {
    fightResponseId: v.id('fightResponses'),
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
    const userId = identity.subject

    const response = await ctx.db.get(args.fightResponseId)
    if (!response) throw new Error('Response not found')
    if (response.responderId !== userId)
      throw new Error('Not authorized to edit this response')

    // Archive current values before updating
    await ctx.db.insert('fightResponseRevisions', {
      fightResponseId: args.fightResponseId,
      facts: response.facts,
      myPov: response.myPov,
      partnerPov: response.partnerPov,
      intensity: response.intensity,
      seriousness: response.seriousness,
      conclusion: response.conclusion,
      fixed: response.fixed,
      createdAt: response.updatedAt,
    })

    // Update response with new values
    await ctx.db.patch(args.fightResponseId, {
      facts: args.facts,
      myPov: args.myPov,
      partnerPov: args.partnerPov,
      intensity: args.intensity,
      seriousness: args.seriousness,
      conclusion: args.conclusion,
      fixed: args.fixed,
      updatedAt: Date.now(),
    })

    return await ctx.db.get(args.fightResponseId)
  },
})

export const submitResponse = mutation({
  args: {
    fightId: v.id('fights'),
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
    const userId = identity.subject

    const fight = await ctx.db.get(args.fightId)
    if (!fight) throw new Error('Fight not found')

    // Check user hasn't already responded
    const existingResponses = await ctx.db
      .query('fightResponses')
      .withIndex('by_fightId', (q) => q.eq('fightId', args.fightId))
      .collect()
    if (existingResponses.some((r) => r.responderId === userId)) {
      throw new Error('You have already responded to this fight')
    }

    const now = Date.now()
    return await ctx.db.insert('fightResponses', {
      fightId: args.fightId,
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
  },
})

export const getFight = query({
  args: {
    fightId: v.id('fights'),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')

    const fight = await ctx.db.get(args.fightId)
    if (!fight) throw new Error('Fight not found')

    // Get participants with names
    const participants = await ctx.db
      .query('fightParticipants')
      .withIndex('by_fightId', (q) => q.eq('fightId', args.fightId))
      .collect()

    const participantsWithNames = await Promise.all(
      participants.map(async (p) => {
        let name: string
        if (p.participantType === 'contact') {
          const contact = await ctx.db.get(
            p.participantId as Id<'contacts'>
          )
          name = contact?.name ?? 'Unknown Contact'
        } else {
          const user = await authComponent.getAnyUserById(ctx, p.participantId)
          name = user?.name ?? 'Unknown User'
        }
        return {
          _id: p._id,
          participantType: p.participantType,
          participantId: p.participantId,
          name,
        }
      })
    )

    // Get all responses with responder names
    const responses = await ctx.db
      .query('fightResponses')
      .withIndex('by_fightId', (q) => q.eq('fightId', args.fightId))
      .collect()

    const responsesWithNames = await Promise.all(
      responses.map(async (r) => {
        const user = await authComponent.getAnyUserById(ctx, r.responderId)
        return {
          ...r,
          responderName: user?.name ?? 'Unknown User',
        }
      })
    )

    return {
      ...fight,
      participants: participantsWithNames,
      responses: responsesWithNames,
    }
  },
})
