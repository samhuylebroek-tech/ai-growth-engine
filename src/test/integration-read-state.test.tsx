import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { IntegrationReadState } from "@/components/integrations/integration-read-state";

afterEach(cleanup);

describe("integration read states", () => {
  it("shows loading without claiming that a source is unconfigured", () => {
    render(
      <IntegrationReadState
        loading
        error={false}
        message="pages.int.connectionsFailed"
        onRetry={() => {}}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Checking the latest information");
    expect(screen.queryByText("Not configured")).not.toBeInTheDocument();
  });

  it("explains unknown data and exposes an accessible retry", () => {
    const retry = vi.fn();
    render(
      <IntegrationReadState
        loading={false}
        error
        message="pages.int.historyReadFailed"
        onRetry={retry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Earlier imports may still exist");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
