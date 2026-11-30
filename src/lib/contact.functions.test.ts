import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import { contactSchema, sendNotificationEmail } from "./contact.functions";

describe("contactSchema", () => {
  test("validates valid payload", () => {
    const valid = {
      name: "Jane Doe",
      email: "jane@example.com",
      company: "Aplica Inc",
      message: "Hello, I would like to learn more about your services.",
    };
    expect(() => contactSchema.parse(valid)).not.toThrow();
  });

  test("rejects invalid email address", () => {
    const invalidEmail = {
      name: "Jane Doe",
      email: "invalid-email",
      message: "Hello, I would like to learn more about your services.",
    };
    expect(() => contactSchema.parse(invalidEmail)).toThrow();
  });

  test("rejects message shorter than 10 characters", () => {
    const shortMsg = {
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Too short",
    };
    expect(() => contactSchema.parse(shortMsg)).toThrow();
  });
});

describe("sendNotificationEmail", () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env['RESEND_API_KEY'];
    delete process.env['NOTIFICATION_EMAIL'];
    delete process.env['RESEND_FROM_EMAIL'];
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  test("returns sent: false with reason when RESEND_API_KEY is not set", async () => {
    const result = await sendNotificationEmail({
      name: "Test User",
      email: "test@example.com",
      message: "This is a test notification message.",
    });

    expect(result.sent).toBe(false);
    expect(result.reason).toContain("RESEND_API_KEY environment variable is not configured");
  });

  test("sends email via Resend API when RESEND_API_KEY is configured", async () => {
    process.env['RESEND_API_KEY'] = "re_test_key_123";
    process.env['NOTIFICATION_EMAIL'] = "info@aplica.biz";

    let capturedUrl = "";
    let capturedHeaders: HeadersInit | undefined;
    let capturedBody: Record<string, unknown> = {};

    global.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      capturedUrl = String(url);
      capturedHeaders = init?.headers;
      capturedBody = JSON.parse(String(init?.body || "{}"));
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    }) as typeof fetch;

    const result = await sendNotificationEmail({
      name: "Bob Jones",
      email: "bob@example.com",
      message: "Testing Resend API notification delivery.",
    });

    expect(result.sent).toBe(true);
    expect(capturedUrl).toBe("https://api.resend.com/emails");
    expect((capturedHeaders as Record<string, string>)["Authorization"]).toBe(
      "Bearer re_test_key_123",
    );
    expect(capturedBody['to']).toEqual(["info@aplica.biz"]);
    expect(capturedBody['reply_to']).toBe("bob@example.com");
  });

  test("escapes visitor text in the HTML of the notification email", async () => {
    process.env['RESEND_API_KEY'] = "re_test_key_123";

    let capturedBody: Record<string, unknown> = {};

    global.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      capturedBody = JSON.parse(String(init?.body || "{}"));
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    }) as typeof fetch;

    const result = await sendNotificationEmail({
      name: '<img src=x onerror="alert(1)">',
      email: "mallory@example.com",
      company: "Tom & Jerry's <b>Ltd</b>",
      message: 'Click <a href="https://example.com">here</a> to verify your account.',
    });

    expect(result.sent).toBe(true);

    const html = String(capturedBody['html']);
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(html).toContain("Tom &amp; Jerry&#39;s &lt;b&gt;Ltd&lt;/b&gt;");
    expect(html).toContain("&lt;a href=&quot;https://example.com&quot;&gt;here&lt;/a&gt;");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<a href");
    expect(html).not.toContain("<b>");

    // The plain-text part of the email keeps the visitor's text exactly as typed.
    expect(String(capturedBody['text'])).toContain(
      'Click <a href="https://example.com">here</a> to verify your account.',
    );
  });

  test("handles failure response from Resend API (e.g., onboarding domain error)", async () => {
    process.env['RESEND_API_KEY'] = "re_test_key_123";

    global.fetch = (async () => {
      return new Response(
        JSON.stringify({ message: "You can only send testing emails to your own email address." }),
        { status: 403 },
      );
    }) as typeof fetch;

    const result = await sendNotificationEmail({
      name: "Bob Jones",
      email: "bob@example.com",
      message: "Testing Resend domain restriction error.",
    });

    expect(result.sent).toBe(false);
    expect(result.reason).toContain("Resend API status 403");
  });
});
