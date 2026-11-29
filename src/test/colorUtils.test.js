import { describe, expect, it } from "vitest";
import { getTextColor } from "../utils/colorUtils";

describe("getTextColor", () => {
  it("returns black text for light backgrounds", () => {
    expect(getTextColor("#FFFFFF")).toBe("#000000");
    expect(getTextColor("#F8E71C")).toBe("#000000");
    expect(getTextColor("#eee")).toBe("#000000");
  });

  it("returns white text for dark backgrounds", () => {
    expect(getTextColor("#000000")).toBe("#FFFFFF");
    expect(getTextColor("#4F46E5")).toBe("#FFFFFF");
    expect(getTextColor("#121318")).toBe("#FFFFFF");
  });
});
