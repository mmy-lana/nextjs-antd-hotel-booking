/**
 * Demo console barrier code (SEC-002 hardening).
 *
 * SECURITY POSTURE — READ BEFORE CHANGING:
 * This value is **not a credential and never was one**. The staff console barrier is a
 * demonstration obstacle only: there is no server, no session authority, and every
 * "staff" action runs against this browser's localStorage. The code exists to keep the
 * console out of a guest's way during a demo and to keep guest records out of casual
 * shoulder-surfing view. It is displayed on the lock screen on purpose.
 *
 * The previously published demonstration passkey has been retired: it no longer unlocks
 * anything, is no longer referenced by any source file, and must not be reinstated.
 *
 * ROTATION: the code is configurable at build time via the
 * `NEXT_PUBLIC_DEMO_STAFF_PASSKEY` environment variable, falling back to the public
 * default below. Because the barrier is client-side, any value chosen this way is
 * readable in the compiled bundle — rotate it to keep the demo honest, not to gain
 * security. If a retired value was ever mirrored into a deployment console, CI secret
 * store or live demo copy, rotating it there is an ops-console step outside this
 * codebase.
 *
 * REAL SECURITY requires server-side authentication: verified credentials over HTTPS,
 * an httpOnly session cookie, and role checks on every request. See README §8.
 */

/** Public fallback demo code, shown on the console lock screen. Not a secret. */
const FALLBACK_DEMO_PASSKEY = 'demo-staff-2026';

/**
 * The demo barrier code for this build.
 *
 * Node verification scripts read the same expression, so a build made with
 * `NEXT_PUBLIC_DEMO_STAFF_PASSKEY` set unlocks with exactly that value.
 */
export const DEMO_STAFF_PASSKEY: string =
  process.env.NEXT_PUBLIC_DEMO_STAFF_PASSKEY ?? FALLBACK_DEMO_PASSKEY;
