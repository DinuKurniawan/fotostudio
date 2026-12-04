/** Public prose quotes the DP percentage; derive it from the same setting the
 *  booking flow charges. Also accepts the legal draft's `[30]%` placeholder.
 *  ponytail: pattern-based prose substitution; switch to a `{{dpPercent}}`
 *  token if editors need wording that no longer says "DP ... %". */
export function applyDpPercent(text: string, dpPercent: number): string {
  return text
    .replace(/\bDP(?:\s+sebesar)?\s+\[?\d+(?:[.,]\d+)?\]?%/gi, `DP sebesar ${dpPercent}%`)
    .replace(/\[\d+\]%/g, `${dpPercent}%`);
}
