import "server-only";

/** Replies go out through Resend's HTTP API — no SDK, no SMTP dependency.
 *  Inactive until RESEND_API_KEY and EMAIL_FROM are set; callers keep the reply
 *  as a dashboard log in that case. */
export type EmailResult =
  | { sent: true }
  | { sent: false; error?: string };

const ENDPOINT = "https://api.resend.com/emails";

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return { sent: false };

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Resend rejects some direct HTTP clients without a User-Agent.
        "User-Agent": "Lenscraft/1.0",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
        text: input.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) return { sent: false, error: `HTTP ${response.status}` };
    return { sent: true };
  } catch {
    return { sent: false, error: "jaringan" };
  }
}
