export function isDirectlyUsableUrl(url: string): boolean {
  if (url.startsWith("data:") || url.startsWith("blob:")) return true;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try { return !new URL(url).hostname.endsWith(".amazonaws.com"); } catch { return false; }
  }
  return false;
}

export async function getPhotoUrl(raw: string | null, signal?: AbortSignal): Promise<string | null> {
  if (!raw || isDirectlyUsableUrl(raw)) return raw;
  try {
    const key = /^https?:/.test(raw) ? new URL(raw).pathname.slice(1) : raw;
    const res = await fetch(
      `/api/upload/presigned/get?key=${encodeURIComponent(key)}`,
      { signal },
    );
    return res.ok ? (await res.json()).url ?? null : null;
  } catch {
    return null;
  }
}
