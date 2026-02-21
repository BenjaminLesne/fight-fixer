import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

export const createContact = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')

    return await ctx.db.insert('contacts', {
      name: args.name,
      createdBy: identity.subject,
    })
  },
})

export const getMyContacts = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')

    const contacts = await ctx.db
      .query('contacts')
      .withIndex('by_createdBy', (q) => q.eq('createdBy', identity.subject))
      .collect()

    return contacts.sort((a, b) => a.name.localeCompare(b.name))
  },
})

export const linkContactToUser = mutation({
  args: {
    contactId: v.id('contacts'),
    linkedUserId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error('Not authenticated')

    const contact = await ctx.db.get(args.contactId)
    if (!contact) throw new Error('Contact not found')
    if (contact.createdBy !== identity.subject) {
      throw new Error('Not authorized')
    }

    await ctx.db.patch(args.contactId, {
      linkedUserId: args.linkedUserId,
    })
  },
})
