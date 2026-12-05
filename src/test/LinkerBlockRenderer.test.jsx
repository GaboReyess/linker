import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LinkerBlockRenderer from "../components/linkers/LinkerBlockRenderer";

describe("LinkerBlockRenderer", () => {
  it("renders section_header", () => {
    render(<LinkerBlockRenderer item={{ id: "1", block_type: "section_header", name: "Redes" }} />);
    expect(screen.getByText("Redes")).toBeTruthy();
  });

  it("renders text_block with title and body", () => {
    render(
      <LinkerBlockRenderer
        item={{
          id: "2",
          block_type: "text_block",
          name: "Sobre mí",
          description: "Desarrollador web",
        }}
      />
    );
    expect(screen.getByText("Sobre mí")).toBeTruthy();
    expect(screen.getByText("Desarrollador web")).toBeTruthy();
  });

  it("renders featured_card with OG image and description", () => {
    render(
      <LinkerBlockRenderer
        item={{
          id: "3",
          block_type: "featured_card",
          name: "Mi Proyecto",
          url: "https://example.com",
          description: "Descripción destacada",
          og_image_url: "https://example.com/og.png",
        }}
      />
    );
    expect(screen.getByText("Mi Proyecto")).toBeTruthy();
    expect(screen.getByText("Descripción destacada")).toBeTruthy();
    expect(screen.getByAltText("Mi Proyecto")).toBeTruthy();
  });

  it("renders action_button with mailto href", () => {
    render(
      <LinkerBlockRenderer
        item={{
          id: "4",
          block_type: "action_button",
          name: "Escríbeme",
          url: "mailto:hola@ejemplo.com",
        }}
      />
    );
    const link = screen.getByRole("link", { name: /Escríbeme/i });
    expect(link.getAttribute("href")).toBe("mailto:hola@ejemplo.com");
  });

  it("blocks dangerous javascript: URLs in link blocks", () => {
    render(
      <LinkerBlockRenderer
        item={{
          id: "5",
          block_type: "link_button",
          name: "Malicioso",
          url: "javascript:alert(1)",
        }}
      />
    );
    const link = screen.getByRole("link", { name: /Malicioso/i });
    expect(link.getAttribute("href")).toBe("#");
  });
});
