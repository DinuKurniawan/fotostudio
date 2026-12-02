import test, { after } from "node:test";
import assert from "node:assert/strict";
import { verifyTurnstile } from "./turnstile";

const originalFetch = globalThis.fetch;
const originalSecret = process.env.TURNSTILE_SECRET_KEY;
const originalNodeEnv = process.env.NODE_ENV;

function setSecret(value?: string) {
  if (value === undefined) delete process.env.TURNSTILE_SECRET_KEY;
  else process.env.TURNSTILE_SECRET_KEY = value;
}

function setNodeEnv(value: string) {
  (process.env as Record<string, string>).NODE_ENV = value;
}

function stubFetch(handler: () => Promise<Response>) {
  globalThis.fetch = handler as typeof fetch;
}

after(() => {
  globalThis.fetch = originalFetch;
  setSecret(originalSecret);
  (process.env as Record<string, string | undefined>).NODE_ENV = originalNodeEnv;
});

test("skips verification locally while no secret is configured", async () => {
  setSecret(undefined);
  setNodeEnv("development");
  stubFetch(() => {
    throw new Error("siteverify should not be called");
  });
  assert.equal(await verifyTurnstile(""), true);
});

test("rejects submissions in production when the secret is missing", async () => {
  setSecret(undefined);
  setNodeEnv("production");
  stubFetch(() => {
    throw new Error("siteverify should not be called");
  });
  assert.equal(await verifyTurnstile(""), false);
  setNodeEnv("test");
});

test("verifies with the secret even when the public site key is missing", async () => {
  const site = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;
  delete process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;
  setSecret("test-secret");
  let called = 0;
  stubFetch(async () => {
    called += 1;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });
  assert.equal(await verifyTurnstile("token"), true);
  assert.equal(called, 1);
  if (site !== undefined) process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY = site;
});

test("rejects an empty token once the secret is configured", async () => {
  setSecret("test-secret");
  stubFetch(() => {
    throw new Error("siteverify should not be called");
  });
  assert.equal(await verifyTurnstile(""), false);
});

test("rejects oversized tokens without calling siteverify", async () => {
  setSecret("test-secret");
  stubFetch(() => {
    throw new Error("siteverify should not be called");
  });
  assert.equal(await verifyTurnstile("x".repeat(4097)), false);
});

test("accepts a token of exactly 4096 characters", async () => {
  setSecret("test-secret");
  let called = 0;
  stubFetch(async () => {
    called += 1;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });
  assert.equal(await verifyTurnstile("x".repeat(4096)), true);
  assert.equal(called, 1);
});

test("accepts only success:true from siteverify", async () => {
  setSecret("test-secret");
  stubFetch(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
  assert.equal(await verifyTurnstile("token"), true);

  stubFetch(async () => new Response(JSON.stringify({ success: false }), { status: 200 }));
  assert.equal(await verifyTurnstile("token"), false);
});

test("fails closed on a non-2xx siteverify response", async () => {
  setSecret("test-secret");
  stubFetch(async () => new Response("upstream error", { status: 500 }));
  assert.equal(await verifyTurnstile("token"), false);
});

test("fails closed on a malformed siteverify body", async () => {
  setSecret("test-secret");
  stubFetch(async () => new Response("<html>not json</html>", { status: 200 }));
  assert.equal(await verifyTurnstile("token"), false);
});

test("fails closed when Cloudflare cannot be reached", async () => {
  setSecret("test-secret");
  stubFetch(async () => {
    throw new Error("offline");
  });
  assert.equal(await verifyTurnstile("token"), false);
});

test("in production, binds the token to the request hostname", async () => {
  setSecret("test-secret");
  setNodeEnv("production");
  const reply = (hostname?: string) =>
    new Response(JSON.stringify({ success: true, ...(hostname ? { hostname } : {}) }));

  stubFetch(async () => reply("codeunchs.my.id"));
  assert.equal(await verifyTurnstile("token", "codeunchs.my.id"), true);
  assert.equal(await verifyTurnstile("token", "codeunchs.my.id:443"), true);
  assert.equal(await verifyTurnstile("token", "CODEUNCHS.MY.ID"), true);

  stubFetch(async () => reply("localhost"));
  assert.equal(await verifyTurnstile("token", "codeunchs.my.id"), false);

  stubFetch(async () => reply());
  assert.equal(await verifyTurnstile("token", "codeunchs.my.id"), false);

  setNodeEnv("test");
});

test("trusts the current hostname outside production", async () => {
  setSecret("test-secret");
  setNodeEnv("development");
  stubFetch(async () => new Response(JSON.stringify({ success: true, hostname: "localhost" }), { status: 200 }));
  assert.equal(await verifyTurnstile("token", "codeunchs.my.id"), true);
  setNodeEnv("test");
});
