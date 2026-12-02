/** Cloudflare Turnstile check. Runs whenever the secret is configured; only a
 *  non-production environment without a secret skips it, so local forms work. */
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function hostOf(value: string): string {
  return value.replace(/:\d+$/, "").toLowerCase();
}

/** Fail closed on network errors, on a missing secret in production, and on a
 *  token minted for a different hostname. A configured site must not accept
 *  unverified submissions just because Cloudflare is unreachable. */
export async function verifyTurnstile(
  token: string,
  expectedHostname?: string,
): Promise<boolean> {
  // A client bundle must never reach the skip branch below.
  if (typeof window !== "undefined") throw new Error("verifyTurnstile runs on the server only");

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("TURNSTILE_SECRET_KEY is missing; rejecting unverified submission.");
      return false;
    }
    return true;
  }
  // Cloudflare tokens stay well under 4 KB; refuse oversized input locally.
  if (!token || token.length > 4096) return false;

  try {
    const response = await fetch(SITEVERIFY, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean; hostname?: string };
    if (result.success !== true) return false;
    // The site key is public, so a token can be minted on any allowlisted host
    // (e.g. localhost). Bind it to the host that is serving this request.
    if (process.env.NODE_ENV === "production" && expectedHostname) {
      if (!result.hostname || hostOf(result.hostname) !== hostOf(expectedHostname)) return false;
    }
    return true;
  } catch {
    return false;
  }
}
