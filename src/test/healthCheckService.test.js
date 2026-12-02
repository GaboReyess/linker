import { describe, expect, it, vi } from "vitest";
import { checkLinksHealth, getHealthStatusMeta } from "../services/healthCheckService";
import { supabase } from "../services/supabaseClient";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

describe("healthCheckService", () => {
  it("maps health check results into readable labels", () => {
    expect(getHealthStatusMeta({ status: "ok", code: 200 })).toMatchObject({
      label: "Activo",
    });
    expect(getHealthStatusMeta({ status: "broken", code: 404 })).toMatchObject({
      label: "Caído (404)",
    });
    expect(getHealthStatusMeta({ status: "timeout" })).toMatchObject({
      label: "Timeout",
    });
    expect(getHealthStatusMeta({ status: "ssl_error" })).toMatchObject({
      label: "Error SSL",
    });
  });

  it("invokes check-links-health edge function filtering invalid URLs", async () => {
    supabase.functions.invoke.mockResolvedValue({
      data: {
        results: {
          "https://react.dev": { status: "ok", code: 200 },
        },
      },
      error: null,
    });

    const results = await checkLinksHealth(["https://react.dev", "not-a-url"]);
    expect(supabase.functions.invoke).toHaveBeenCalledWith("check-links-health", {
      body: { urls: ["https://react.dev"] },
    });
    expect(results["https://react.dev"]).toEqual({ status: "ok", code: 200 });
  });
});
