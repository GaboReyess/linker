import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import LinkerLivePreview from "../components/linkers/LinkerLivePreview";

describe("LinkerLivePreview", () => {
  it("renders title, description, static blocks, and dynamic category links", () => {
    render(
      <LinkerLivePreview
        title="Mi Portfolio"
        description="Enlaces principales"
        themeColor="#4F46E5"
        items={[
          {
            tempId: "1",
            name: "GitHub",
            url: "https://github.com/example",
            block_type: "link_button",
          },
        ]}
        categories={[
          {
            id: 10,
            name: "Redes",
            links: [
              {
                id: 101,
                name: "LinkedIn",
                link: "https://linkedin.com/in/example",
                description: "",
              },
            ],
          },
        ]}
        dynamicCategoryIds={[10]}
        isProtected={true}
      />
    );

    expect(screen.getByText("Mi Portfolio")).toBeInTheDocument();
    expect(screen.getByText("Enlaces principales")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByText("LinkedIn")).toBeInTheDocument();
    expect(screen.getByText("Protegido con PIN")).toBeInTheDocument();
  });

  it("renders empty placeholder when no links or dynamic categories exist", () => {
    render(<LinkerLivePreview title="" description="" items={[]} />);
    expect(screen.getByText("Título de tu Linker")).toBeInTheDocument();
    expect(
      screen.getByText(/Agrega links o vincula una categoría dinámica/i)
    ).toBeInTheDocument();
  });
});
