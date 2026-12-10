import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

afterEach(cleanup);
describe("shared design primitives retain interaction contracts (internal DOM tests)", () => {
  it("keeps disabled buttons from dispatching actions", () => {
    const action = vi.fn();
    render(
      <Button disabled onClick={action}>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(action).not.toHaveBeenCalled();
  });
  it("keeps link semantics when a button wraps a link", () => {
    render(
      <Button asChild>
        <a href="/pricing">Plans</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Plans" })).toHaveAttribute("href", "/pricing");
  });
  it("forwards input refs and preserves editable invalid fields", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <>
        <label>
          Email
          <Input ref={ref} aria-invalid defaultValue="draft" />
        </label>
        <label>
          Notes
          <Textarea defaultValue="notes" />
        </label>
      </>,
    );
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "updated" } });
    fireEvent.change(screen.getByLabelText("Notes"), { target: { value: "kept" } });
    expect(ref.current?.value).toBe("updated");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Notes")).toHaveValue("kept");
  });
  it("opens and closes an accessible dialog", () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Review</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Review draft</DialogTitle>
          <DialogDescription>No execution.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    expect(screen.getByRole("dialog", { name: "Review draft" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("retains switch and checkbox state callbacks", () => {
    const toggle = vi.fn();
    const check = vi.fn();
    render(
      <>
        <Switch aria-label="Analytics" onCheckedChange={toggle} />
        <Checkbox aria-label="Confirm" onCheckedChange={check} />
      </>,
    );
    fireEvent.click(screen.getByRole("switch", { name: "Analytics" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Confirm" }));
    expect(toggle).toHaveBeenCalledWith(true);
    expect(check).toHaveBeenCalledWith(true);
  });
  it("keeps keyboard tab navigation and panels", () => {
    render(
      <Tabs defaultValue="first">
        <TabsList aria-label="Views">
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="second">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="first">First view</TabsContent>
        <TabsContent value="second">Second view</TabsContent>
      </Tabs>,
    );
    fireEvent.keyDown(screen.getByRole("tab", { name: "Second" }), { key: "Enter" });
    expect(screen.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Second" })).toHaveTextContent("Second view");
  });
});
