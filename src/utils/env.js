/**
 * Returns true when running in local development (Vite dev server or localhost).
 * Used to hide sample/testing helpers in production builds (Vercel).
 */
export function isLocalDev() {
  if (import.meta.env.DEV) return true;
  if (typeof window !== "undefined") {
    return ["localhost", "127.0.0.1"].includes(window.location.hostname);
  }
  return false;
}
