import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import LinkHealthBadge from "../components/ui/LinkHealthBadge";

describe("LinkHealthBadge", () => {
  it("renders nothing when no result is provided", () => {
    const { container } = render(<LinkHealthBadge result={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders Activo and Caído (404) badges", () => {
    const { rerender } = render(
      <LinkHealthBadge result={{ status: "ok", code: 200 }} />
    );
    expect(screen.getByText("Activo")).toBeInTheDocument();

    rerender(<LinkHealthBadge result={{ status: "broken", code: 404 }} />);
    expect(screen.getByText("Caído (404)")).toBeInTheDocument();
  });
});
