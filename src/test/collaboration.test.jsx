import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  DEFAULT_PERMISSIONS_BY_ROLE,
  detectEditorPreset,
  resolveMemberPermissions,
} from "../utils/linkerPermissions";
import ViewLinker from "../pages/linkers/ViewLinker";
import SortableBlocksList from "../components/linkers/SortableBlocksList";

const mockRpc = vi.fn();

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: async () => {
            if (table === "linkers") {
              return {
                data: {
                  id: "linker-1",
                  user_id: "owner-1",
                  title: "Linker Colaborativo",
                  slug: "collab-1",
                  description: "Descripción",
                  theme_color: "#4F46E5",
                },
                error: null,
              };
            }
            if (table === "public_profiles") {
              return {
                data: {
                  name: "Gabo",
                  lastname: "Reyes",
                  photo_url: null,
                },
                error: null,
              };
            }
            return { data: null, error: null };
          },
        }),
      }),
    }),
    rpc: (...args) => mockRpc(...args),
  },
}));

describe("linkerPermissions", () => {
  it("resolves default permissions for editor and detects presets", () => {
    const basic = resolveMemberPermissions("editor", null);
    expect(basic).toEqual(DEFAULT_PERMISSIONS_BY_ROLE.editor);
    expect(detectEditorPreset(basic)).toBe("basic");

    const full = {
      ...basic,
      can_edit_others: true,
      can_reorder: true,
    };
    expect(detectEditorPreset(full)).toBe("full");

    const custom = {
      ...basic,
      can_link_dynamic_categories: true,
    };
    expect(detectEditorPreset(custom)).toBe("custom");
  });
});

describe("ViewLinker collaborators indicator", () => {
  beforeEach(() => {
    mockRpc.mockReset();
  });

  it("shows clickable 'y otros' and reveals collaborators list when clicked", async () => {
    mockRpc.mockImplementation(async (fnName) => {
      if (fnName === "get_linker_collaborators_public") {
        return {
          data: [
            {
              user_id: "u-2",
              name: "Ana",
              lastname: "López",
              photo_url: null,
              role: "editor",
            },
            {
              user_id: "u-3",
              name: "Carlos",
              lastname: "Méndez",
              photo_url: null,
              role: "admin",
            },
          ],
          error: null,
        };
      }
      if (fnName === "verify_linker_access") {
        return {
          data: { status: "ok", items: [], dynamic_items: [] },
          error: null,
        };
      }
      return { data: null, error: null };
    });

    render(
      <MemoryRouter initialEntries={["/l/collab-1"]}>
        <Routes>
          <Route path="/l/:slug" element={<ViewLinker />} />
        </Routes>
      </MemoryRouter>
    );

    const othersBtn = await screen.findByRole("button", { name: /y otros/i });
    expect(othersBtn).toBeInTheDocument();

    fireEvent.click(othersBtn);

    expect(screen.getByText(/Colaboradores \(2\)/i)).toBeInTheDocument();
    expect(screen.getByText("Ana López")).toBeInTheDocument();
    expect(screen.getByText("Carlos Méndez")).toBeInTheDocument();
  });
});

describe("SortableBlocksList RBAC & audit trail", () => {
  it("shows Agregado por badge and restricts edit/remove to own items when canEditItem is scoped", () => {
    const items = [
      {
        tempId: "1",
        dbId: "db-1",
        name: "Link ajeno",
        url: "https://example.com/1",
        block_type: "link_button",
        created_by: "owner-1",
      },
      {
        tempId: "2",
        dbId: "db-2",
        name: "Mi link",
        url: "https://example.com/2",
        block_type: "link_button",
        created_by: "editor-1",
      },
    ];

    render(
      <SortableBlocksList
        items={items}
        onReorder={vi.fn()}
        onMove={vi.fn()}
        onRemove={vi.fn()}
        onToggleFeatured={vi.fn()}
        canReorder={false}
        canEditItem={(item) => item.created_by === "editor-1"}
        authorMap={{
          "owner-1": "Gabo Reyes",
          "editor-1": "Ana López",
        }}
      />
    );

    expect(screen.getByText("Agregado por Gabo Reyes")).toBeInTheDocument();
    expect(screen.getByText("Agregado por Ana López")).toBeInTheDocument();
    expect(screen.getAllByTitle("Quitar bloque")).toHaveLength(1);
    expect(screen.queryByText("↑")).not.toBeInTheDocument();
  });
});
