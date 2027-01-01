/** Files of any other kind are stored under this type and only ever downloaded. */
export const OTHER = "application/octet-stream";

/** Document upload rules, shared by the server action, the upload route and the forms. */
export const ALLOWED_TYPES = new Map([
  ["application/pdf", ".pdf"], ["image/jpeg", ".jpg"], ["image/png", ".png"],
  ["image/webp", ".webp"], ["image/heic", ".heic"],
  ["application/msword", ".doc"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
  // Voice messages and recordings, videos, spreadsheets, text and archives.
  ["audio/webm", ".webm"], ["audio/ogg", ".ogg"], ["audio/mpeg", ".mp3"], ["audio/mp4", ".m4a"],
  ["audio/x-m4a", ".m4a"], ["audio/aac", ".aac"], ["audio/wav", ".wav"], ["audio/x-wav", ".wav"], ["audio/amr", ".amr"],
  ["video/mp4", ".mp4"], ["video/quicktime", ".mov"], ["video/webm", ".webm"], ["video/3gpp", ".3gp"],
  ["application/vnd.ms-excel", ".xls"], ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
  ["application/vnd.ms-powerpoint", ".ppt"], ["application/vnd.openxmlformats-officedocument.presentationml.presentation", ".pptx"],
  ["text/plain", ".txt"], ["application/zip", ".zip"], ["application/x-rar-compressed", ".rar"], ["image/gif", ".gif"],
  // Anything else is kept as a plain download, never shown in the browser.
  [OTHER, ""],
]);
export const ACCEPT = [...ALLOWED_TYPES.keys()].filter((k) => k !== OTHER).join(",");

/**
 * A 1,000-page scanned PDF is usually 100–400 MB. On Vercel files go straight from the browser
 * to Blob storage, so the 4.5 MB function limit does not apply. Local disk uploads pass through
 * the server action, whose body limit is set in next.config.ts.
 */
export const MAX_BLOB_BYTES = 500 * 1024 * 1024;
export const MAX_LOCAL_BYTES = 200 * 1024 * 1024;

const BY_EXT: Record<string, string> = {
  pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  heic: "image/heic", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", ogg: "audio/ogg", opus: "audio/ogg", amr: "audio/amr",
  mp4: "video/mp4", mov: "video/quicktime", "3gp": "video/3gpp", xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", txt: "text/plain", zip: "application/zip", gif: "image/gif",
};
/** Some phones send HEIC or Word files without a type; fall back to the extension. */
export function fileType(name: string, type: string): string {
  if (type) return type;
  return BY_EXT[name.split(".").pop()?.toLowerCase() ?? ""] ?? "";
}

/** The type a case document is stored under: a known type, or OTHER for any other file. */
export function docType(name: string, type: string): string {
  const t = fileType(name, type);
  if (ALLOWED_TYPES.has(t)) return t;
  const byExt = BY_EXT[name.split(".").pop()?.toLowerCase() ?? ""];
  return byExt && ALLOWED_TYPES.has(byExt) ? byExt : OTHER;
}
/** The storage extension: the known one, or the file's own (letters and digits only). */
export function docExt(name: string, mime: string): string {
  const known = ALLOWED_TYPES.get(mime);
  if (known) return known;
  const e = (name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  return e && name.includes(".") ? `.${e}` : "";
}

export function cleanFilename(name: string, ext = ""): string {
  return name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(0, 120) || `document${ext}`;
}

/** Photos and videos for the home page gallery. */
export const MEDIA_TYPES = new Map([
  ["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"],
  ["video/mp4", ".mp4"], ["video/webm", ".webm"], ["video/quicktime", ".mov"],
]);
export const MEDIA_ACCEPT = [...MEDIA_TYPES.keys()].join(",");
export const MAX_MEDIA_BYTES = 500 * 1024 * 1024;
