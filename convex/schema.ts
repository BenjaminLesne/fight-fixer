import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  fights: defineTable({
    name: v.string(),
    date: v.number(),
    createdBy: v.string(),
    createdAt: v.number(),
  }).index('by_createdBy', ['createdBy']),

  fightParticipants: defineTable({
    fightId: v.id('fights'),
    participantType: v.union(v.literal('user'), v.literal('contact')),
    participantId: v.string(),
  }).index('by_fightId', ['fightId']).index('by_participantId', ['participantId']),

  fightResponses: defineTable({
    fightId: v.id('fights'),
    responderId: v.string(),
    facts: v.string(),
    myPov: v.string(),
    partnerPov: v.string(),
    intensity: v.number(),
    seriousness: v.number(),
    conclusion: v.string(),
    fixed: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_fightId', ['fightId']).index('by_responderId', ['responderId']),

  fightResponseRevisions: defineTable({
    fightResponseId: v.id('fightResponses'),
    facts: v.string(),
    myPov: v.string(),
    partnerPov: v.string(),
    intensity: v.number(),
    seriousness: v.number(),
    conclusion: v.string(),
    fixed: v.number(),
    createdAt: v.number(),
  }).index('by_fightResponseId', ['fightResponseId']),

  contacts: defineTable({
    name: v.string(),
    createdBy: v.string(),
    linkedUserId: v.optional(v.string()),
  }).index('by_createdBy', ['createdBy']),
})
