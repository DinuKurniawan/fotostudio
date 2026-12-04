import { LOGIN_LOCK_MS, LOGIN_MAX_FAILURES } from "./policy";

export type LockState = { failedLogins: number; lockedUntil: Date | null };

/** One wrong password or TOTP. A failure during an active lock must never
 *  shorten or clear it, or wrong guesses would unlock the account early. */
export function nextFailureState(user: LockState, now = Date.now()): LockState {
  const activeLock =
    user.lockedUntil && user.lockedUntil.getTime() > now ? user.lockedUntil : null;
  const failures = user.failedLogins + 1;
  const locked = failures >= LOGIN_MAX_FAILURES;

  return {
    failedLogins: locked ? 0 : failures,
    lockedUntil: activeLock ?? (locked ? new Date(now + LOGIN_LOCK_MS) : null),
  };
}
