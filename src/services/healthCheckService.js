import { supabase } from "./supabaseClient";
import { isValidHttpUrl } from "./metadataService";

const BATCH_SIZE = 20;

export function getHealthStatusMeta(result) {
  if (!result) return null;
  switch (result.status) {
    case "ok":
      return {
        status: "ok",
        label: "Activo",
        badgeClass: "bg-success",
      };
    case "timeout":
      return {
        status: "timeout",
        label: "Timeout",
        badgeClass: "bg-warning text-dark",
      };
    case "ssl_error":
      return {
        status: "ssl_error",
        label: "Error SSL",
        badgeClass: "bg-danger",
      };
    case "warning":
      return {
        status: "warning",
        label: result.code ? `HTTP ${result.code}` : "Revisar",
        badgeClass: "bg-warning text-dark",
      };
    case "broken":
    default:
      return {
        status: "broken",
        label: result.code ? `Caído (${result.code})` : "Caído",
        badgeClass: "bg-danger",
      };
  }
}

export async function checkLinksHealth(urls = []) {
  const validUrls = [...new Set(urls.filter((u) => isValidHttpUrl(u)))];
  if (validUrls.length === 0) return {};

  const merged = {};
  for (let i = 0; i < validUrls.length; i += BATCH_SIZE) {
    const batch = validUrls.slice(i, i + BATCH_SIZE);
    const { data, error } = await supabase.functions.invoke("check-links-health", {
      body: { urls: batch },
    });

    if (error) {
      throw new Error(error.message || "No se pudo verificar el estado de los enlaces.");
    }

    if (data?.results && typeof data.results === "object") {
      Object.assign(merged, data.results);
    }
  }

  return merged;
}
