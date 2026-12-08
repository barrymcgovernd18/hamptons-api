/**
 * Property and story photos returned to the mobile app.
 *
 * Real per-property photos are kept. Stock, brand cards, and the banned
 * 16 Wills Point file are dropped so a list never repeats one generic house.
 * When nothing real remains, callers return null and an empty gallery.
 */

const BANNED_FILE = /16-wills-point\./i;

// Curated library files (lib_*, og-*, hamptons-01.jpg) and Unsplash are not
// photographs of the record they are attached to.
const STOCK_FILE =
  /^(?:lib_|og[-_]|unedited-hero|(?:hamptons|palm-?beach|miami|aspen)-\d+\.)/i;

export function isGenericPhoto(url?: string | null): boolean {
  if (!url) return false;
  const value = url.trim();
  if (!value) return false;
  if (BANNED_FILE.test(value)) return true;
  if (/images\.unsplash\.com|unsplash\.com\/photos\//i.test(value)) return true;
  const path = value.split("?")[0] ?? "";
  const file = decodeURIComponent(path.split("/").pop() || "");
  if (BANNED_FILE.test(file)) return true;
  if (/unedited-hero/i.test(file)) return true;
  return STOCK_FILE.test(file);
}

/** A photo safe to show for this record, or null when it is generic or empty. */
export function displayPhoto(url?: string | null): string | null {
  if (!url) return null;
  const value = url.trim();
  if (!value || isGenericPhoto(value)) return null;
  return value;
}

function pushPhoto(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        pushPhoto(JSON.parse(trimmed), out);
        return;
      } catch {
        // Not JSON. Keep going and treat an http string as a URL.
      }
    }
    out.push(trimmed);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) pushPhoto(item, out);
    return;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("url" in record) pushPhoto(record.url, out);
    if ("image_url" in record) pushPhoto(record.image_url, out);
    if ("imageUrl" in record) pushPhoto(record.imageUrl, out);
    if ("src" in record) pushPhoto(record.src, out);
  }
}

/**
 * Real photos from every candidate field, in order, with generic URLs and
 * duplicates removed. The first entry is the one to use as the primary image.
 */
export function realPhotos(...candidates: unknown[]): string[] {
  const raw: string[] = [];
  for (const candidate of candidates) pushPhoto(candidate, raw);
  const seen = new Set<string>();
  const photos: string[] = [];
  for (const url of raw) {
    const photo = displayPhoto(url);
    if (!photo || seen.has(photo)) continue;
    seen.add(photo);
    photos.push(photo);
  }
  return photos;
}

/** Street-only key so "14 St Mary's Lane, Amagansett" matches "14 St Marys Ln". */
export function addressKey(address?: string | null): string {
  const street = (address || "").split(",")[0] ?? "";
  return street
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/\broad\b/g, "rd")
    .replace(/\bstreet\b/g, "st")
    .replace(/\bavenue\b/g, "ave")
    .replace(/\bboulevard\b/g, "blvd")
    .replace(/\bdrive\b/g, "dr")
    .replace(/\blane\b/g, "ln")
    .replace(/\bcourt\b/g, "ct")
    .replace(/\s+/g, " ")
    .trim();
}
