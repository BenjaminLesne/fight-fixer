/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from 'convex/server'
import type * as auth from '../auth.js'
import type * as contacts from '../contacts.js'
import type * as fights from '../fights.js'
import type * as http from '../http.js'
import type { ComponentApi as BetterAuthComponentApi } from '@convex-dev/better-auth/dist/component/_generated/component.js'

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth
  contacts: typeof contacts
  fights: typeof fights
  http: typeof http
}>
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, 'public'>
>
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, 'internal'>
>

export declare const components: {
  betterAuth: BetterAuthComponentApi
}
