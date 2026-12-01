import { siteConfig } from "./site-config";

/** Best-effort studio notification over a WhatsApp gateway that accepts
 *  `POST { target, message }` (Fonnte, Wablas, Meta proxy, …).
 *
 *  Inactive until WHATSAPP_API_URL and WHATSAPP_API_TOKEN are set. A failing
 *  gateway must never fail the booking, so errors are swallowed. */
export async function notifyStudio(message: string): Promise<void> {
  const url = process.env.WHATSAPP_API_URL;
  const token = process.env.WHATSAPP_API_TOKEN;
  if (!url || !token) return;

  const target = process.env.NOTIFY_WHATSAPP_TO ?? siteConfig.whatsapp;
  try {
    await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ target, message }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // ponytail: delivery is best-effort; swap in a retry queue if it matters.
  }
}
