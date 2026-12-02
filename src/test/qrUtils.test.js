import { describe, expect, it } from "vitest";
import { generateQrSvg, sanitizeFileName } from "../utils/qrUtils";

describe("qrUtils", () => {
  it("sanitizes filenames removing accents and special characters", () => {
    expect(sanitizeFileName("Mi Linker & Más!")).toBe("mi-linker-mas");
    expect(sanitizeFileName("")).toBe("linker-qr");
  });

  it("generates a valid SVG string with optional frame and label", async () => {
    const plain = await generateQrSvg("https://linker.app/l/demo", {
      showFrame: false,
    });
    expect(plain).toContain("<svg");

    const framed = await generateQrSvg("https://linker.app/l/demo", {
      showFrame: true,
      label: "Mi Portfolio",
      fgColor: "#4F46E5",
    });
    expect(framed).toContain("<svg");
    expect(framed).toContain("Mi Portfolio");
    expect(framed).toContain("#4F46E5");
  });
});
