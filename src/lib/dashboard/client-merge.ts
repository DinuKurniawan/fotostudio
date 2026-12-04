/** Pure helpers for the client merge/delete flows, so the rules stay testable
 *  without a database or a running server action. */

/** Last 8 digits of a WhatsApp number: the part shared by 08… and 628…
 *  spellings of the same number, and by legacy rows saved before normalisation. */
export function waKey(value: string): string {
  return value.replace(/\D/g, "").slice(-8);
}

export function mergeTags(primary: string[], secondary: string[]): string[] {
  return [...new Set([...primary, ...secondary])].slice(0, 12);
}

/** Split requested ids into ones safe to delete and ones still holding an
 *  active booking. */
export function partitionDeletable(
  ids: readonly string[],
  blocked: ReadonlySet<string>,
): { deletable: string[]; skipped: string[] } {
  const deletable: string[] = [];
  const skipped: string[] = [];
  for (const id of ids) (blocked.has(id) ? skipped : deletable).push(id);
  return { deletable, skipped };
}
