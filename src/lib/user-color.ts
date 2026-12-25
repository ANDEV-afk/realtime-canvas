/**
 * Returns a stable, distinct cursor color for a user.
 *
 * Using the user id as the seed means the same person keeps their color across
 * reconnects and boards, while different users get visually different hues.
 */
export function getUserColor(seed?: string | null): string {
  const value = seed && seed.length > 0 ? seed : "anonymous";
  let hash = 0;

  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }

  const hue = (hash >>> 0) % 360;
  return `hsl(${hue} 68% 42%)`;
}
