import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import QuickCaptureModal from "../components/tools/QuickCaptureModal";

describe("QuickCaptureModal", () => {
  it("sets real javascript: href on bookmarklet link bypassing React 19 URL blocking", () => {
    render(<QuickCaptureModal isOpen={true} onClose={vi.fn()} />);

    const link = screen.getByRole("link", { name: /\+ Guardar en Linker/i });
    const href = link.getAttribute("href");

    expect(href).toMatch(/^javascript:\(function\(\)/);
    expect(href).not.toContain("React has blocked");
  });
});
