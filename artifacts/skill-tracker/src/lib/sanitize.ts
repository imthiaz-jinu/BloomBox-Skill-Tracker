/**
 * Client-side input sanitization utilities.
 *
 * React's JSX already escapes all text-content expressions ({value}), so HTML
 * injection through text fields is not possible in this app. The real client-side
 * XSS vector is unsanitized URLs rendered into `href` or `src` attributes —
 * a `javascript:` or `data:text/html` URI executes code on click/load.
 *
 * These utilities provide:
 *  - sanitizeText   — trim + length cap for free-text fields (defense-in-depth)
 *  - sanitizeUrl    — allow-list of safe schemes, rejects javascript:/data:/etc.
 *  - isSafeUrl      — boolean predicate for conditional rendering
 */

const SAFE_SCHEMES = ["https:", "http:", "mailto:", "tel:"];

/**
 * Returns true only if the URL uses an explicitly allowed scheme.
 * Handles edge cases: leading whitespace, mixed case, and URL encoding tricks.
 */
export function isSafeUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return SAFE_SCHEMES.includes(url.protocol);
  } catch {
    return false;
  }
}

/**
 * Returns the URL unchanged if it is safe, otherwise returns an empty string.
 * Always use this before putting a user-supplied value into an href/src attribute.
 *
 * @example
 *   <a href={sanitizeUrl(resource.url)}>…</a>
 */
export function sanitizeUrl(raw: string | null | undefined): string {
  return isSafeUrl(raw) ? raw!.trim() : "";
}

/**
 * Trims whitespace and caps length for free-text inputs.
 * React escapes all JSX text expressions, so this is defense-in-depth for
 * any future non-JSX rendering path (e.g. PDF export, server templates).
 *
 * @param maxLength defaults to 2000
 */
export function sanitizeText(raw: string | null | undefined, maxLength = 2000): string {
  if (!raw) return "";
  return raw.trim().slice(0, maxLength);
}

/**
 * Zod `.refine()` helper — use in schemas to reject unsafe URLs at validation time.
 *
 * @example
 *   url: z.string().optional().refine(v => !v || isUrlSafeForZod(v), {
 *     message: "URL must start with https:// or http://",
 *   })
 */
export function isUrlSafeForZod(value: string | undefined): boolean {
  if (!value) return true;
  return isSafeUrl(value);
}
