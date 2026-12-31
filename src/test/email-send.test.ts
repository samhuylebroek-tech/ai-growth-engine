import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendLovableEmail = vi.hoisted(() => vi.fn());

vi.mock("@lovable.dev/email-js", () => ({
  EmailAPIError: class EmailAPIError extends Error {},
  cancelLovableEmail: vi.fn(),
  sendLovableEmail,
}));
vi.mock("@react-email/render", () => ({ render: vi.fn().mockResolvedValue("<p>Hallo</p>") }));
vi.mock("@/lib/email-templates/registry", () => ({
  TEMPLATES: {
    welcome: { component: () => null, subject: "Welkom bij Upnova" },
  },
}));

import { sendTemplateEmail } from "@/lib/email-templates/send-email";

describe("Upnova app email", () => {
  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "test-key");
    sendLovableEmail.mockReset().mockResolvedValue({ status: "sent" });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("uses the approved sender identity and verified sending domain", async () => {
    await expect(
      sendTemplateEmail("welcome", "klant@example.be", { idempotencyKey: "welcome-123" }),
    ).resolves.toEqual({ sent: true });

    expect(sendLovableEmail).toHaveBeenCalledOnce();
    expect(sendLovableEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: { name: "Upnova", address: "info@upnova.be" },
        sender_domain: "notify.upnova.be",
        to: "klant@example.be",
        idempotency_key: "welcome-123",
      }),
      expect.objectContaining({ apiKey: "test-key" }),
    );
  });
});
