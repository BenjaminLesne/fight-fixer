# PRD: Fight Fixer

## Introduction

Fight Fixer is an app for logging interpersonal conflicts. Users create a "fight" entry with structured fields (facts, feelings, intensity, resolution status). Each tagged partner can fill their own POV on the same fight. Both sides are visible once you choose to reveal them, but hidden by default to encourage unbiased responses.

The app uses Convex as the primary real-time database, TanStack Start for routing/SSR, Shadcn/ui for components, and Better Auth for authentication.

**Convex Dashboard:** https://dashboard.convex.dev/t/benjaminlesne/fight-fixer/disciplined-chameleon-859

## Goals

- Let users log fights with structured data (facts, POV, intensity, seriousness, resolution)
- Support multi-party conflicts (2+ participants)
- Each participant fills their own independent POV form
- Partners' answers hidden by default to prevent bias; revealable on demand
- Persist custom contacts for reuse; mergeable with real accounts later
- Editable entries with revision history
- Simple chronological fight list (MVP, no filters)

## User Stories

### US-001: Convex schema for fights and contacts
**Description:** As a developer, I need the database tables to store fights, fight responses, and contacts.

**Acceptance Criteria:**
- [ ] `fights` table: id, name (string), date (number/timestamp), createdBy (string, user ID), createdAt (number)
- [ ] `fightParticipants` table: fightId, participantType ("user" | "contact"), participantId (userId or contactId)
- [ ] `fightResponses` table: fightId, responderId (userId), facts (string), myPov (string), partnerPov (string), intensity (number 1-5), seriousness (number 1-5), conclusion (string), fixed (number 1-5), createdAt, updatedAt
- [ ] `fightResponseRevisions` table: fightResponseId, snapshot of all response fields, createdAt (stores previous version before each edit)
- [ ] `contacts` table: name (string), createdBy (userId), linkedUserId (optional, for merge-with-account-later)
- [ ] Remove demo `products` and `todos` tables
- [ ] `pnpm dlx convex dev` succeeds with new schema
- [ ] Typecheck passes

### US-002: Convex mutations and queries for fights
**Description:** As a developer, I need CRUD operations for fights so the UI can create and read fight data.

**Acceptance Criteria:**
- [ ] `createFight` mutation: creates fight + fightParticipants + the creator's initial fightResponse in one transaction
- [ ] `getMyFights` query: returns fights where current user is creator OR a participant, sorted by date desc
- [ ] `getFight` query: returns fight details + all participants + all responses (for a given fightId)
- [ ] `updateResponse` mutation: updates a fightResponse, saves previous version to fightResponseRevisions
- [ ] All mutations validate that the caller is authenticated
- [ ] Typecheck passes

### US-003: Convex mutations and queries for contacts
**Description:** As a developer, I need CRUD for contacts so users can manage their custom contact list.

**Acceptance Criteria:**
- [ ] `createContact` mutation: creates a contact for the current user
- [ ] `getMyContacts` query: returns contacts created by the current user
- [ ] `linkContactToUser` mutation: sets linkedUserId on a contact (for future account merge)
- [ ] Typecheck passes

### US-004: Create Fight form page
**Description:** As a user, I want to fill out a form to log a new fight so I can record what happened.

**Acceptance Criteria:**
- [ ] Route at `/fights/new`
- [ ] Form fields:
  - Fight name: text input (required)
  - Date: datetime picker, default = now
  - Who are you fighting with: multi-select combo box. Shows Better Auth users + user's contacts. Can type a new name to create a contact on the fly
  - What happened (Facts): textarea (required)
  - My POV: textarea
  - Partner's POV (what I think): textarea
  - Intensity: 1-5 star rating (labeled: 1=calm, 5=screaming)
  - Seriousness: 1-5 star rating (labeled: 1=trivial, 5=crisis)
  - Conclusion: textarea
  - Was the fight fixed: 1-5 slider (1=totally disagree, 5=totally agree)
- [ ] Submit calls `createFight` mutation
- [ ] On success, redirects to the fight detail page
- [ ] Form validation: name and facts are required
- [ ] If user types a new contact name in the partner select, it creates the contact before submitting
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-005: Fight list page
**Description:** As a user, I want to see all my fights in a list so I can review past conflicts.

**Acceptance Criteria:**
- [ ] Route at `/fights` (or `/`)
- [ ] Shows chronological list (newest first) of fights where user is creator or participant
- [ ] Each list item shows: fight name, date, partner name(s), intensity stars, fixed status
- [ ] Clicking a fight navigates to `/fights/$fightId`
- [ ] Empty state message when no fights exist
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-006: Fight detail page
**Description:** As a user, I want to view the full details of a fight including all participants' responses.

**Acceptance Criteria:**
- [ ] Route at `/fights/$fightId`
- [ ] Shows fight name, date, participants
- [ ] Shows the current user's response in full
- [ ] Partner responses are collapsed/hidden by default with a "Reveal partner's answers" button
- [ ] Clicking reveal shows partner's full response alongside yours
- [ ] If current user hasn't submitted a response yet (they were tagged by someone else), show the form to fill it
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-007: Edit own response
**Description:** As a user, I want to edit my response to a fight so I can update my thoughts over time.

**Acceptance Criteria:**
- [ ] Edit button on fight detail page (only for user's own response)
- [ ] Opens the same form pre-filled with existing answers
- [ ] On save, calls `updateResponse` which archives the old version in revisions
- [ ] Success feedback (toast or inline message)
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-008: Navigation and layout
**Description:** As a user, I want navigation links to move between pages easily.

**Acceptance Criteria:**
- [ ] Header/sidebar includes link to fight list and "New Fight" button
- [ ] Active route is visually highlighted
- [ ] Unauthenticated users are redirected to sign-in
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

## Functional Requirements

- FR-1: Users must be authenticated to access any fight feature
- FR-2: `createFight` stores fight metadata + participant links + creator's response atomically
- FR-3: Partner select combines Better Auth users and user's custom contacts in one dropdown with multi-select
- FR-4: Typing a new name in the partner select creates a persisted contact
- FR-5: A contact can later be linked to a real user account via `linkedUserId`
- FR-6: Fight list returns fights where user is creator OR tagged as participant
- FR-7: Fight detail hides other participants' responses by default; reveal is per-session (not persisted)
- FR-8: Each user can only edit their own response, never others'
- FR-9: Editing a response saves the previous version as a revision
- FR-10: Fights support 2+ participants; each fills their own response form
- FR-11: Date field defaults to current datetime
- FR-12: Intensity and seriousness are 1-5 integer ratings
- FR-13: "Fixed" is a 1-5 scale (not boolean)
- FR-14: Textarea fields max 5000 characters, fight name max 200 characters
- FR-15: "Reveal partner answers" is session-only state (not persisted to DB)
- FR-16: Contacts store name only (no extra fields beyond name, createdBy, linkedUserId)

## Non-Goals

- No notifications/invitations when tagged in a fight (MVP)
- No filtering, sorting, or search on the fight list (MVP)
- No revision history UI (revisions are stored but not displayed yet)
- No deleting fights
- No image/file attachments
- No real-time collaborative editing
- No analytics/statistics dashboard
- No export functionality

## Design Considerations

- Use Shadcn/ui components: Input, Textarea, Select/Combobox, Slider, Button, Card, Dialog
- Star ratings: use a custom star component with lucide-react `Star` icon
- Fixed scale: use Shadcn Slider component (1-5)
- Partner select: Shadcn Combobox with multi-select + "create new" option
- Fight list: Card-based layout, each card shows summary info
- Detail page: sections for each field, collapsible partner responses
- Mobile-first, responsive

## Technical Considerations

- **Database:** Convex is the single database. Remove Drizzle ORM + `pg` dependency + `src/db/` folder entirely
- **Auth integration:** Use `@convex-dev/better-auth` package to store Better Auth users/sessions directly in Convex. This means:
  - Users table lives in Convex (auto-managed by the Better Auth component)
  - `ctx.auth.getUserIdentity()` available in all Convex functions to get current user
  - Users are queryable in Convex for the partner select dropdown (no sync needed)
  - Current `src/lib/auth.ts` (stateless Better Auth) must be replaced with the Convex component setup
  - Remove `src/db/` directory, `drizzle.config.ts`, `drizzle-orm`, `drizzle-kit`, `pg` packages
- **File-based routing:** New routes in `src/routes/fights/` directory
- **Form handling:** Consider react-hook-form + zod for validation
- **Real-time:** Convex queries are reactive by default; fight list and detail page update live

## Success Metrics

- User can create a fight in under 2 minutes
- Partner can fill their POV without seeing the creator's answers first
- All form fields save correctly and display on detail page
- Response edits are tracked (old version preserved)

## Open Questions

None — all resolved. Better Auth users live in Convex via `@convex-dev/better-auth`.
