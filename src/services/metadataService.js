import { supabase } from "./supabaseClient";

export function isValidHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSafeHref(value, { allowContactSchemes = false } = {}) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const allowed = allowContactSchemes
      ? ["http:", "https:", "mailto:", "tel:"]
      : ["http:", "https:"];
    if (!allowed.includes(parsed.protocol)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function getFallbackFavicon(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return "";
  }
}

export async function fetchLinkMetadata(url) {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!isValidHttpUrl(trimmed)) {
    return { title: "", description: "", favicon_url: "", og_image_url: "" };
  }

  const fallbackFavicon = getFallbackFavicon(trimmed);

  try {
    const { data, error } = await supabase.functions.invoke("fetch-og-metadata", {
      body: { url: trimmed },
    });

    if (error || !data) {
      return {
        title: "",
        description: "",
        favicon_url: fallbackFavicon,
        og_image_url: "",
      };
    }

    return {
      title: data.title || "",
      description: data.description || "",
      favicon_url: data.favicon_url || fallbackFavicon,
      og_image_url: data.og_image_url || "",
    };
  } catch {
    return {
      title: "",
      description: "",
      favicon_url: fallbackFavicon,
      og_image_url: "",
    };
  }
}
