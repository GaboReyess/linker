import { describe, expect, it } from "vitest";
import { buildBookmarkletHref, getSafeRedirectPath } from "../utils/quickCapture";

describe("quickCapture", () => {
  it("builds a javascript bookmarklet pointing to /quick-save", () => {
    const href = buildBookmarkletHref("https://linker-smoky.vercel.app/");
    expect(href.startsWith("javascript:")).toBe(true);
    expect(href).toContain("https://linker-smoky.vercel.app/quick-save?url=");
    expect(href).toContain("document.title");
  });

  it("validates internal redirect paths against open-redirect", () => {
    expect(getSafeRedirectPath("/quick-save?url=https://x.com")).toBe(
      "/quick-save?url=https://x.com"
    );
    expect(getSafeRedirectPath("https://evil.com")).toBe("/categories");
    expect(getSafeRedirectPath("//evil.com")).toBe("/categories");
    expect(getSafeRedirectPath(null)).toBe("/categories");
  });
});
