const prefix = "/api/ancestral/v1/";
const operations = new Set(["claim", "peer", "inbox", "thread", "send"]);
const phonePattern = /^\+[1-9][0-9]{6,14}$/;
const authPattern = /^Bearer ([a-zA-Z0-9_-]{32,128})$/;
const pageSize = 100;
const maxRequestBytes = 48 * 1024;

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

function error(message, status = 400) {
  return json({ error: message }, status);
}

function operation(request) {
  const path = new URL(request.url).pathname;
  const name = path.startsWith(prefix) && path.slice(prefix.length);
  return operations.has(name) ? name : null;
}

async function readPayload(request) {
  if (!request.body) return error("Enter a JSON object.");
  if (Number(request.headers.get("Content-Length")) > maxRequestBytes) {
    return error("Request too large.", 413);
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maxRequestBytes) {
        await reader.cancel();
        return error("Request too large.", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(body + decoder.decode());
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    return error("Invalid JSON request.");
  } finally {
    reader.releaseLock();
  }
  return error("Enter a JSON object.");
}

function first(cursor) {
  return cursor.toArray()[0];
}

const messageColumns = 'id, sender AS "from", recipient AS "to", body, at, client_id AS clientId';

export class AncestralInbox {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        phone TEXT PRIMARY KEY, credential TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY, sender TEXT NOT NULL, recipient TEXT NOT NULL,
        body TEXT NOT NULL, at INTEGER NOT NULL, client_id TEXT NOT NULL,
        UNIQUE(sender, client_id)
      );
      CREATE INDEX IF NOT EXISTS messages_pair ON messages(sender, recipient, id);
      CREATE INDEX IF NOT EXISTS messages_incoming ON messages(recipient, sender, id);
    `);
  }

  claim(phone, credential) {
    if (typeof phone !== "string" || !phonePattern.test(phone)) {
      return error("Enter your number with its country code.");
    }
    // Keep the old operation name for installed clients. A number and a
    // newly generated bearer token must never create a mailbox.
    const owner = first(this.sql.exec("SELECT phone FROM accounts WHERE credential = ?", credential));
    if (owner?.phone !== phone) return error("Check the original number and inbox recovery key.", 403);
    return json({ phone });
  }

  registered(peer) {
    return !!first(this.sql.exec("SELECT 1 FROM accounts WHERE phone = ?", peer));
  }

  send(sender, peer, { body, clientId }) {
    if (typeof body !== "string" || !body.trim() || body.length > 4096) {
      return error("Enter a message of up to 4096 characters.");
    }
    if (typeof clientId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(clientId)) {
      return error("Invalid message ID.");
    }
    if (!this.registered(peer)) return error("No legacy inbox here. Use an invitation or carrier SMS.", 409);
    this.sql.exec(
      "INSERT INTO messages(sender, recipient, body, at, client_id) VALUES (?, ?, ?, ?, ?) " +
      "ON CONFLICT(sender, client_id) DO NOTHING", sender, peer, body, Date.now(), clientId
    );
    const message = first(this.sql.exec(
      `SELECT ${messageColumns} FROM messages WHERE sender = ? AND client_id = ?`, sender, clientId
    ));
    if (message.to !== peer || message.body !== body) {
      return error("This message ID has already been used for another message.", 409);
    }
    return json({ message, registered: true });
  }

  thread(phone, peer, before) {
    const page = this.sql.exec(`
      SELECT ${messageColumns} FROM messages
      WHERE id < ? AND ((sender = ? AND recipient = ?) OR (sender = ? AND recipient = ?))
      ORDER BY id DESC LIMIT ?
    `, before, phone, peer, peer, phone, pageSize + 1).toArray();
    const messages = page.slice(0, pageSize).reverse();
    const nextBefore = page.length > pageSize ? messages[0].id : null;
    return json({ messages, nextBefore, registered: this.registered(peer) });
  }

  inbox(phone, before) {
    // Filter after grouping so older pages never repeat an earlier sender.
    const page = this.sql.exec(`
      SELECT latest.peer, latest.lastId, m.at
      FROM (SELECT sender AS peer, MAX(id) AS lastId FROM messages
            WHERE recipient = ? GROUP BY sender HAVING MAX(id) < ?) AS latest
      JOIN messages m ON m.id = latest.lastId
      ORDER BY latest.lastId DESC LIMIT ?
    `, phone, before, pageSize + 1).toArray();
    const threads = page.slice(0, pageSize);
    const nextBefore = page.length > pageSize ? threads[threads.length - 1].lastId : null;
    return json({ threads, nextBefore });
  }

  async fetch(request) {
    const op = operation(request);
    if (!op) return error("Unknown inbox action.", 404);
    if (request.method !== "POST") return error("Use POST for inbox requests.", 405);
    const key = authPattern.exec(request.headers.get("Authorization") || "")?.[1];
    if (!key) return error("An inbox key is required.", 401);
    const data = await readPayload(request);
    if (data instanceof Response) return data;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
    const credential = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    // All database work after this point is synchronous on this one Durable Object.
    if (op === "claim") return this.claim(data.phone, credential);
    const account = first(this.sql.exec("SELECT phone FROM accounts WHERE credential = ?", credential));
    if (!account) return error("Restore your existing inbox with its recovery key.", 401);
    const before = data.before === undefined ? Number.MAX_SAFE_INTEGER : data.before;
    if (!Number.isSafeInteger(before) || before < 1) return error("Invalid page cursor.");
    if (op === "inbox") return this.inbox(account.phone, before);
    if (typeof data.peer !== "string" || !phonePattern.test(data.peer)) {
      return error("Enter the recipient’s number with its country code.");
    }
    if (op === "peer") return json({ registered: this.registered(data.peer) });
    if (op === "thread") return this.thread(account.phone, data.peer, before);
    return this.send(account.phone, data.peer, data);
  }
}

export async function handleAncestralRequest(request, env) {
  if (!operation(request)) return error("Unknown inbox action.", 404);
  const namespace = env.ANCESTRAL_INBOX;
  return namespace.get(namespace.idFromName("family-inboxes-v1")).fetch(request);
}

export default { fetch: handleAncestralRequest };
