// The default avatar: the username's first character on a color picked from
// the username, so the same account always looks the same. Every color keeps
// white text readable.

export const AVATAR_COLORS = [
  '#2f4b7c',
  '#7a3e9d',
  '#a63f22',
  '#1f6f5c',
  '#8a5a00',
  '#b0306a',
  '#3d6b2f',
  '#5b4b8a',
] as const

export function avatarFor(username: string): { initial: string; color: string } {
  // By code point, so a character outside the BMP is not split in half.
  const first = Array.from(username.trim())[0] ?? '?'
  let hash = 0
  for (const ch of username.toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  return { initial: first.toUpperCase(), color: AVATAR_COLORS[hash % AVATAR_COLORS.length] }
}
