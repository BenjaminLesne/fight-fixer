# Fight Fixer

Couples fight resolution app. Each partner logs their perspective on a fight, then both sides are revealed for comparison.

## Tech Stack

- **Frontend**: TanStack Start (React 19) + TanStack Router (file-based) + Vite + Nitro SSR
- **Backend**: Convex (real-time DB + serverless functions)
- **Auth**: Better Auth via `@convex-dev/better-auth` (email/password, no email verification)
- **Styling**: Tailwind CSS v4 + shadcn/ui + Radix UI
- **Forms**: React Hook Form + Zod validation
- **Hosting**: Vercel (frontend) + Convex Cloud (backend)

## Architecture

```
src/
  routes/             # TanStack file-based routes
    __root.tsx        # Root layout
    _authenticated.tsx # Auth guard layout
    _authenticated/
      fights/         # Fight CRUD pages
        index.tsx     # Fight list
        new.tsx       # Create fight
        $fightId.tsx  # Fight detail (respond + reveal)
    sign-in.tsx
  lib/
    auth-server.ts    # Server-side auth (convexBetterAuthReactStart)
  components/ui/      # shadcn components
  integrations/convex/ # Convex provider setup

convex/
  schema.ts           # DB schema (fights, fightParticipants, fightResponses, fightResponseRevisions, contacts)
  fights.ts           # Fight queries/mutations
  contacts.ts         # Contact queries/mutations
  auth.ts             # Better Auth config (uses SITE_URL env var)
  http.ts             # HTTP routes (auth endpoints)
  auth.config.ts      # Convex auth config
```

## Data Model

- **fights**: name, date, createdBy
- **fightParticipants**: links fights to users/contacts (participantType: user|contact)
- **fightResponses**: each participant's perspective (facts, myPov, partnerPov, intensity, seriousness, conclusion, fixed)
- **fightResponseRevisions**: edit history for responses
- **contacts**: user's partner list (name, createdBy, optional linkedUserId)

## Getting Started

```bash
pnpm install
pnpm dev          # starts Vite dev server on :3000 + Convex dev
```

Convex dev server starts automatically via `convex.config.ts`.

## Environment Variables

### `.env.local` (local dev)

```bash
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=<generate with: openssl rand -hex 32>
CONVEX_DEPLOYMENT=dev:disciplined-chameleon-859
VITE_CONVEX_URL=https://disciplined-chameleon-859.eu-west-1.convex.cloud
VITE_CONVEX_SITE_URL=https://disciplined-chameleon-859.eu-west-1.convex.site
VITE_SITE_URL=http://localhost:3000
```

### Convex env vars (set via `npx convex env set KEY VALUE [--prod]`)

The Convex backend reads these at runtime:
- `SITE_URL` - used in `convex/auth.ts` for Better Auth `baseURL`

### Vercel env vars (production)

| Variable | Description |
|---|---|
| `CONVEX_DEPLOYMENT` | `prod:affable-sheep-35` |
| `VITE_CONVEX_URL` | `https://affable-sheep-35.eu-west-1.convex.cloud` |
| `VITE_CONVEX_SITE_URL` | `https://affable-sheep-35.eu-west-1.convex.site` |
| `VITE_SITE_URL` | Production domain URL |
| `BETTER_AUTH_URL` | Same as `VITE_SITE_URL` |
| `BETTER_AUTH_SECRET` | Unique secret for prod |

## Deployments

| Environment | Convex | Frontend |
|---|---|---|
| Dev | `disciplined-chameleon-859` (eu-west-1) | `localhost:3000` |
| Prod | `affable-sheep-35` (eu-west-1) | https://fight-fixer.vercel.app |

**Convex Dashboard**: https://dashboard.convex.dev/t/benjaminlesne/fight-fixer

### Deploy Commands

```bash
# Deploy Convex backend to prod
npx convex deploy --yes

# Deploy frontend to Vercel
vercel --prod

# Set Convex prod env vars
npx convex env set SITE_URL https://your-domain.vercel.app --prod
```

## Scripts

```bash
pnpm dev        # Dev server
pnpm build      # Production build
pnpm test       # Vitest
pnpm lint       # ESLint
pnpm format     # Prettier check
pnpm check      # Prettier write + ESLint fix
```

## UI Components

Add shadcn components:

```bash
pnpm dlx shadcn@latest add button
```
