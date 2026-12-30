import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const api = vi.hoisted(() => ({
  load: vi.fn(),
  save: vi.fn(),
  test: vi.fn(),
  start: vi.fn(),
  batch: vi.fn(),
  finish: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  invalidate: vi.fn(),
}));

vi.mock("@/lib/comm.functions", () => ({
  getCommCenter: api.load,
  setCommSetting: api.save,
  sendTestMessage: api.test,
  startPlatformMessage: api.start,
  sendPlatformMessageBatch: api.batch,
  finishPlatformMessage: api.finish,
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: api.invalidate }),
  useQuery: () => ({
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    data: {
      ok: true,
      me: "info@upnova.be",
      settings: [
        { key: "notify_owner_new_customer", enabled: true, updated_at: "2026-12-30T22:00:00Z" },
        { key: "welcome_customer", enabled: true, updated_at: "2026-12-30T22:00:00Z" },
      ],
      messages: [],
      counts: { all: 3, trial: 2, trial_ending: 0, paying: 1 },
    },
  }),
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    tag: "nl-BE",
    t: (key: string, vars?: Record<string, unknown>) =>
      vars ? `${key} ${JSON.stringify(vars)}` : key,
  }),
}));
vi.mock("sonner", () => ({ toast: { success: api.success, error: api.error } }));

import { CommCenter } from "@/components/admin/comm-center";

const write = (subject: string, body: string) => {
  const boxes = screen.getAllByRole("textbox");
  fireEvent.change(boxes[0]!, { target: { value: subject } });
  fireEvent.change(boxes[1]!, { target: { value: body } });
};

describe("communication in the control center", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("changes an automatic e-mail only with a reason", async () => {
    api.save.mockResolvedValue({ ok: true });
    render(<CommCenter orgs={[]} />);
    fireEvent.click(screen.getByRole("switch", { name: "cc.comm.mail.welcome" }));
    const apply = screen.getByRole("button", { name: "cc.comm.turnOff" });
    expect(apply).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("cc.comm.reason"), {
      target: { value: "Tijdelijk uit" },
    });
    fireEvent.click(apply);
    await waitFor(() =>
      expect(api.save).toHaveBeenCalledWith({
        data: { key: "welcome_customer", enabled: false, reason: "Tijdelijk uit" },
      }),
    );
  });

  it("keeps sending closed until the message is complete, then asks to confirm the number of recipients", async () => {
    api.start.mockResolvedValue({ ok: true, id: "m1" });
    api.batch
      .mockResolvedValueOnce({ ok: true, sent: 2, failed: 0, next: 2, done: false })
      .mockResolvedValueOnce({ ok: true, sent: 1, failed: 0, next: 3, done: true });
    api.finish.mockResolvedValue({ ok: true });
    render(<CommCenter orgs={[]} />);
    const send = screen.getByRole("button", { name: "cc.comm.send" });
    expect(send).toHaveProperty("disabled", true);
    write("Nieuw in Upnova", "Dit is een bericht voor al onze klanten.");
    expect(send).toHaveProperty("disabled", false);
    fireEvent.click(send);
    expect(api.start).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: 'cc.comm.confirmSend {"n":3}' }));
    await waitFor(() =>
      expect(api.finish).toHaveBeenCalledWith({ data: { id: "m1", sent: 3, failed: 0 } }),
    );
    expect(api.batch).toHaveBeenNthCalledWith(1, { data: { id: "m1", offset: 0 } });
    expect(api.batch).toHaveBeenNthCalledWith(2, { data: { id: "m1", offset: 2 } });
    expect(api.success).toHaveBeenCalled();
  });

  it("closes a message with what was really sent when a step fails, without repeating it", async () => {
    api.start.mockResolvedValue({ ok: true, id: "m2" });
    api.batch
      .mockResolvedValueOnce({ ok: true, sent: 1, failed: 1, next: 2, done: false })
      .mockResolvedValueOnce({ ok: false, error: "unavailable" });
    api.finish.mockResolvedValue({ ok: true });
    render(<CommCenter orgs={[]} />);
    write("Nieuw in Upnova", "Dit is een bericht voor al onze klanten.");
    fireEvent.click(screen.getByRole("button", { name: "cc.comm.send" }));
    fireEvent.click(screen.getByRole("button", { name: 'cc.comm.confirmSend {"n":3}' }));
    await waitFor(() =>
      expect(api.finish).toHaveBeenCalledWith({ data: { id: "m2", sent: 1, failed: 1 } }),
    );
    expect(api.batch).toHaveBeenCalledTimes(2);
    expect(api.error).toHaveBeenCalled();
  });

  it("sends a test only to the administrator and never starts a customer message", async () => {
    api.test.mockResolvedValue({ ok: true });
    render(<CommCenter orgs={[]} />);
    write("Nieuw in Upnova", "Dit is een bericht voor al onze klanten.");
    fireEvent.click(screen.getByRole("button", { name: "cc.comm.test" }));
    await waitFor(() => expect(api.test).toHaveBeenCalledTimes(1));
    expect(api.start).not.toHaveBeenCalled();
  });
});
