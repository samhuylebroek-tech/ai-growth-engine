import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { BudgetSimulator } from "@/components/growth/budget-simulator";
afterEach(cleanup);
describe("budget simulator interactions (no persistence or provider calls)", () => {
  it("calculates entered assumptions, changes the horizon and clears projections", () => {
    render(<BudgetSimulator />);
    fireEvent.click(screen.getByRole("button", { name: "Compare budget scenarios" }));
    fireEvent.change(screen.getByLabelText("Monthly budget"), { target: { value: "600" } });
    fireEvent.change(screen.getByLabelText("Expected cost per enquiry — low"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByLabelText("Enquiries becoming a sale (%) — low"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByLabelText("Average revenue per sale — low"), {
      target: { value: "100" },
    });
    const article = screen.getByRole("heading", { name: "Balanced" }).closest("article");
    if (!article) throw new Error("Balanced scenario is missing");
    const result = within(article);
    expect(result.getByText("90")).toBeTruthy();
    expect(result.getByText("9")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Planning period"), { target: { value: "180" } });
    expect(result.getByText("180")).toBeTruthy();
    expect(result.getByText("18")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Expected cost per enquiry — low"), {
      target: { value: "" },
    });
    expect(result.getAllByText("Not estimated")).toHaveLength(5);
  });
});
