import test from "node:test";
import assert from "node:assert/strict";
import { LOGIN_LOCK_MS, LOGIN_MAX_FAILURES } from "./policy";
import { nextFailureState } from "./lockout";

const NOW = 1_800_000_000_000;
const user = (failedLogins: number, lockedUntil: Date | null = null) => ({ failedLogins, lockedUntil });

test("failures below the limit only increment the counter", () => {
  const next = nextFailureState(user(0), NOW);
  assert.equal(next.failedLogins, 1);
  assert.equal(next.lockedUntil, null);
});

test("the last allowed failure starts a lock", () => {
  const next = nextFailureState(user(LOGIN_MAX_FAILURES - 1), NOW);
  assert.equal(next.failedLogins, 0);
  assert.equal(next.lockedUntil?.getTime(), NOW + LOGIN_LOCK_MS);
});

test("a failure during an active lock keeps the original expiry", () => {
  const until = new Date(NOW + 60_000);
  const next = nextFailureState(user(0, until), NOW);
  assert.equal(next.lockedUntil, until);
});

test("an expired lock does not linger", () => {
  const next = nextFailureState(user(0, new Date(NOW - 1)), NOW);
  assert.equal(next.lockedUntil, null);
  assert.equal(next.failedLogins, 1);
});
