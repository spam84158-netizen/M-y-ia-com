export type ClassValue = string | number | false | null | undefined | ClassValue[] | { [key: string]: boolean | null | undefined };

function toClasses(value: ClassValue, out: string[]) {
  if (!value) return;
  if (typeof value === 'string' || typeof value === 'number') {
    out.push(String(value));
    return;
  }
  if (Array.isArray(value)) {
    for (const v of value) toClasses(v, out);
    return;
  }
  for (const [k, v] of Object.entries(value)) {
    if (v) out.push(k);
  }
}

/**
 * Minimal class joiner (no tailwind-merge dependency) to keep Termux disk usage low.
 */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  for (const input of inputs) toClasses(input, out);
  // dedupe while preserving order (later wins for exact duplicates only)
  const seen = new Set<string>();
  const result: string[] = [];
  for (let i = out.length - 1; i >= 0; i--) {
    const v = out[i];
    if (!v || seen.has(v)) continue;
    seen.add(v);
    result.push(v);
  }
  return result.reverse().join(' ');
}
