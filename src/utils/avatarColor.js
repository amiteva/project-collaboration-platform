// Deterministic avatar color based on user ID — same user always gets same color
const AVATAR_COLORS = [
  '#636B2F', // olive green
  '#8F8FBF', // muted purple
  '#A07040', // warm brown
  '#B05878', // muted rose
  '#4E5A28', // medium olive
  '#7A6BAE', // lavender purple
]

export function getAvatarColor(userId) {
  if (!userId) return AVATAR_COLORS[0]
  const id = typeof userId === 'number' ? userId : String(userId).split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[id % AVATAR_COLORS.length]
}
