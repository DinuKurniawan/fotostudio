const DEFAULT_PATH = "/dashboard";

/** Only same-origin paths. Rejects `//host` and `/\host`, the usual
 *  open-redirect spellings. */
export function safeNextPath(value: string | string[] | undefined | null): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return DEFAULT_PATH;
  }
  return raw;
}
