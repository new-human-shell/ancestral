import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes } from "node:crypto";
import worker, { AncestralInbox } from "./worker.mjs";

// The closed registration check can also target local workerd. Recovery
// tests seed old credentials directly in disposable in-memory SQLite only.
const origin = new URL(process.env.ANCESTRAL_TEST_ORIGIN || "http://127.0.0.1");
assert(["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname));
const db = new DatabaseSync(":memory:");
const ctx = { storage: { sql: { exec(query, ...params) {
  if (query.includes("CREATE TABLE")) {
    db.exec(query);
    return;
  }
  const rows = db.prepare(query).all(...params);
  return { toArray: () => rows };
} } } };
let service = new AncestralInbox(ctx);
const env = { ANCESTRAL_INBOX: { idFromName: name => name, get: () => service } };

function call(op, key, value, method = "POST") {
  const request = new Request(new URL("/api/ancestral/v1/" + op, origin), {
    method,
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(value) : undefined,
  });
  return process.env.ANCESTRAL_TEST_ORIGIN ? fetch(request) : worker.fetch(request, env);
}

async function ok(op, key, value) {
  const result = await call(op, key, value);
  const body = await result.json();
  assert.equal(result.status, 200, body.error);
  assert.equal(result.headers.get("Cache-Control"), "no-store");
  return body;
}

const newKey = () => randomBytes(32).toString("base64url");
const me = "+12025550100";
const you = "+12025550101";
const third = "+12025550102";
const a = newKey(), b = newKey(), c = newKey();

function seed(phone, key) {
  db.prepare("INSERT INTO accounts(phone,credential) VALUES (?,?)").run(phone, createHash("sha256").update(key).digest("hex"));
}
test("the old claim route cannot create an account", async () => {
  const key = newKey();
  assert.equal((await call("claim", key, {phone: me})).status, 403);
  assert.equal((await call("inbox", key, {})).status, 401);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM accounts").get().n, 0);
});

const seeded = {skip: !!process.env.ANCESTRAL_TEST_ORIGIN};
test("legacy recovery, offline recipient, durable history and idempotent sends", seeded, async () => {
  seed(me, a);
  assert.equal((await call("inbox", b, {})).status, 401);
  assert.equal((await call("inbox", "", {})).status, 401);
  assert.equal((await call("claim", a, { phone: " 1-202-555-0100" })).status, 400);
  assert.deepEqual(await ok("claim", a, { phone: me }), { phone: me });
  assert.deepEqual(await ok("claim", a, { phone: me }), { phone: me });
  assert.deepEqual(await ok("peer", a, { peer: you }), { registered: false });
  const bad = await call("claim", c, {phone: me}), unknown = await call("claim", c, {phone: you});
  assert.equal(bad.status, 403);
  assert.deepEqual(await bad.json(), await unknown.json());
  assert.equal((await call("send", a, {peer: you, body:"Test", clientId:"unknown"})).status, 409);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM messages").get().n, 0);
  seed(you, b);
  const outbound = { peer: you, body: "Welcome back 🌱", clientId: "pre-install" };
  const [first, duplicate] = await Promise.all([ok("send", a, outbound), ok("send", a, outbound)]);
  assert.deepEqual(first, duplicate);
  assert.equal(first.registered, true);
  assert.equal(first.message.from, me);
  assert.equal(first.message.to, you);
  assert.equal((await call("send", a, { ...outbound, body: "Different" })).status, 409);
  assert.equal((await call("send", a, { ...outbound, peer: third })).status, 409);
  // Re-create the object over the same SQLite database to exercise cold starts.
  service = new AncestralInbox(ctx);
  assert.deepEqual(await ok("claim", b, { phone: you }), { phone: you });
  assert.equal((await call("claim", c, { phone: you })).status, 403);
  assert.equal((await call("claim", b, { phone: third })).status, 403);
  assert.deepEqual(await ok("peer", a, { peer: you }), { registered: true });
  assert.deepEqual(await ok("inbox", b, {}), {
    threads: [{ peer: me, lastId: first.message.id, at: first.message.at }], nextBefore: null,
  });
  assert.deepEqual(await ok("thread", b, { peer: me }), {
    messages: [first.message], nextBefore: null, registered: true,
  });
  assert.deepEqual((await ok("thread", a, { peer: you })).messages, [first.message]);
  const reply = await ok("send", b, { peer: me, body: "Got it.", clientId: "reply" });
  assert.deepEqual((await ok("thread", a, { peer: you })).messages, [first.message, reply.message]);
  seed(third, c);
  await ok("claim", c, { phone: third });
  assert.deepEqual((await ok("inbox", c, { phone: me })).threads, []);
  assert.deepEqual((await ok("thread", c, { peer: you, phone: me })).messages, []);
  assert.equal((await call("thread", c, { peer: you, before: "0" })).status, 400);
  assert.equal((await call("send", b, { ...outbound, body: "x".repeat(4097) })).status, 400);
  assert.equal((await call("send", b, { ...outbound, body: "x".repeat(50000) })).status, 413);
  assert.equal((await call("peer", c, {}, "GET")).status, 405);
  assert.equal((await call("dump", c, {})).status, 404);

  for (let i = 0; i < 101; i++) {
    await ok("send", a, { peer: you, body: "Page " + i, clientId: "page-" + i });
  }
  const page1 = await ok("thread", b, { peer: me });
  assert.equal(page1.messages.length, 100);
  assert.equal(page1.messages.at(-1).body, "Page 100");
  const page2 = await ok("thread", b, { peer: me, before: page1.nextBefore });
  assert.equal(page2.nextBefore, null);
  assert.equal(page2.messages.length, 3);
  assert.equal(page2.messages[0].id, first.message.id);
  assert(page2.messages.at(-1).id < page1.messages[0].id);
  assert.equal((await ok("inbox", b, { before: page1.messages.at(-1).id })).threads.length, 0);
});

test("incoming request pagination covers distinct senders without returning message bodies", seeded, async () => {
  const recipient = "+16045550100", key = newKey();
  seed(recipient, key);
  for (let i = 0; i < 101; i++) {
    const source = "+" + (1303 + i) + "5550100";
    const senderKey = newKey();
    seed(source, senderKey);
    await ok("claim", senderKey, { phone: source });
    await ok("send", senderKey, { peer: recipient, body: "Request", clientId: "first" });
  }
  await ok("claim", key, { phone: recipient });
  const a = await ok("inbox", key, {}), b = await ok("inbox", key, { before: a.nextBefore });
  assert.equal(a.threads.length, 100);
  assert.equal(b.threads.length, 1);
  assert.equal(b.nextBefore, null);
  assert.equal(new Set([...a.threads, ...b.threads].map(request => request.peer)).size, 101);
  assert.deepEqual(Object.keys(a.threads[0]).sort(), ["at", "lastId", "peer"]);
});
