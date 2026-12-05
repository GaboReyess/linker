import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  isValidHttpUrl,
  getSafeHref,
  getFallbackFavicon,
  fetchLinkMetadata,
} from "../services/metadataService";
import { supabase } from "../services/supabaseClient";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

describe("metadataService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates http and https URLs", () => {
    expect(isValidHttpUrl("https://github.com")).toBe(true);
    expect(isValidHttpUrl("http://example.com/path")).toBe(true);
    expect(isValidHttpUrl("ftp://example.com")).toBe(false);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);
    expect(isValidHttpUrl("")).toBe(false);
  });

  it("sanitizes hrefs and blocks dangerous schemes", () => {
    expect(getSafeHref("https://github.com")).toBe("https://github.com/");
    expect(getSafeHref("javascript:alert(1)")).toBeNull();
    expect(getSafeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(getSafeHref("mailto:hola@ejemplo.com")).toBeNull();
    expect(getSafeHref("mailto:hola@ejemplo.com", { allowContactSchemes: true })).toBe(
      "mailto:hola@ejemplo.com"
    );
    expect(getSafeHref("tel:+573001234567", { allowContactSchemes: true })).toBe(
      "tel:+573001234567"
    );
  });

  it("builds fallback favicon URL for valid hosts", () => {
    expect(getFallbackFavicon("https://github.com/user")).toBe(
      "https://www.google.com/s2/favicons?domain=github.com&sz=64"
    );
    expect(getFallbackFavicon("invalid")).toBe("");
  });

  it("returns extracted metadata from edge function", async () => {
    supabase.functions.invoke.mockResolvedValueOnce({
      data: {
        title: "GitHub",
        description: "Code hosting",
        favicon_url: "https://github.com/fluidicon.png",
        og_image_url: "https://github.com/og.png",
      },
      error: null,
    });

    const result = await fetchLinkMetadata("https://github.com");
    expect(result).toEqual({
      title: "GitHub",
      description: "Code hosting",
      favicon_url: "https://github.com/fluidicon.png",
      og_image_url: "https://github.com/og.png",
    });
  });

  it("falls back gracefully when edge function fails", async () => {
    supabase.functions.invoke.mockResolvedValueOnce({
      data: null,
      error: { message: "Edge function error" },
    });

    const result = await fetchLinkMetadata("https://example.com");
    expect(result).toEqual({
      title: "",
      description: "",
      favicon_url: "https://www.google.com/s2/favicons?domain=example.com&sz=64",
      og_image_url: "",
    });
  });
});
