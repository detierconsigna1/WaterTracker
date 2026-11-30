/** Minimal class-name joiner (keeps the bundle free of clsx/tailwind-merge). */
export function cn(...parts: Array<string | false | null | undefined | 0>): string {
  return parts.filter(Boolean).join(' ');
}
