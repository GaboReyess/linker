/**
 * Builds the 1-click bookmarklet href that captures the current tab URL and title
 * and opens Linker's compact /quick-save popup.
 */
export function buildBookmarkletHref(origin) {
  const base = (origin || "").replace(/\/+$/, "");
  const code = `(function(){var u=encodeURIComponent(location.href),t=encodeURIComponent(document.title||'');window.open('${base}/quick-save?url='+u+'&title='+t,'linker_quick_save','width=480,height=620,noopener,noreferrer');})();`;
  return `javascript:${code}`;
}

/**
 * Validates that an internal redirect path is safe (starts with single '/').
 */
export function getSafeRedirectPath(rawRedirect, fallback = "/categories") {
  if (!rawRedirect || typeof rawRedirect !== "string") return fallback;
  if (!rawRedirect.startsWith("/") || rawRedirect.startsWith("//")) {
    return fallback;
  }
  return rawRedirect;
}
