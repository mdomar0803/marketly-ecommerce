export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

/**
 * The API stores image paths like `media\images\file.webp`.
 * The backend mounts the media folder at `/media`, so stored values have to be
 * turned into something a browser can render.
 */
export function getMediaUrl(storedPath?: string | null): string | null {
  if (!storedPath) return null;

  if (/^https?:\/\//i.test(storedPath)) return storedPath;

  const normalized = storedPath.replace(/\\/g, "/").replace(/^\.\//, "");

  if (normalized.startsWith("/")) {
    return `${API_BASE_URL}${normalized}`;
  }

  if (normalized.startsWith("media/")) {
    return `${API_BASE_URL}/${normalized}`;
  }

  return `${API_BASE_URL}/media/${normalized}`;
}
