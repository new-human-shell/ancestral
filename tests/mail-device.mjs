import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";

const app = "org.rootenterprise.ancestral";
const home = "https://appassets.androidplatform.net/index.html";
const sender = "+1000" + String(randomInt(1e10)).padStart(10, "0");
const recipient = sender.slice(0, -1) + ((Number(sender.at(-1)) + 1) % 10);
const letter = "A letter written before your first install.";
const reply = "I found it after installing Ancestral.";
const adb = (...args) => execFileSync("adb", args, { encoding: "utf8", timeout: 20000 }).trim();

async function until(stage, check, timeout = 45000) {
  const deadline = Date.now() + timeout;
  do {
    const result = await check();
    if (result) return result;
    await sleep(300);
  } while (Date.now() < deadline);
  throw Error("Timed out at " + stage);
}

let socket, port, serial = 0;
const pending = new Map();
let exceptions = [];
function recordException(details) {
  if (!details || exceptions.length >= 8) return;
  const frame = details.stackTrace?.callFrames?.[0];
  const file = (frame?.url || details.url || "").split("/").pop();
  exceptions.push({
    name: /^[A-Za-z]+Error$/.test(details.exception?.className) ? details.exception.className : "JavaScript exception",
    file: /^[a-z-]+\.js$/.test(file) ? file : "unknown",
    line: (frame?.lineNumber ?? details.lineNumber ?? -1) + 1,
    column: (frame?.columnNumber ?? details.columnNumber ?? -1) + 1,
  });
}

async function diagnostics() {
  if (socket?.readyState !== WebSocket.OPEN) return {webView: "disconnected"};
  // Keep credentials, account numbers, contact names and message text out of CI.
  const state = await evaluate(`(() => {
    const main = document.querySelector('#main');
    const account = document.querySelector('#mail-account');
    const text = account?.textContent || '';
    return {
      ready: document.readyState,
      visibility: document.visibilityState,
      homeOrigin: location.href === ${JSON.stringify(home)},
      activeTab: document.querySelector('nav [aria-current="page"]')?.dataset.tab,
      homeRendered: !!main?.querySelector('[data-region=welcome] h1'),
      messagesRendered: !!account,
      setupControl: !!document.querySelector('[data-act=mail-setup]'),
      recoveryControl: !!document.querySelector('[data-act=mail-key]'),
      openingInbox: text.includes('Opening your inbox'),
      inboxError: !!account?.querySelector('.mail-error'),
      timeoutError: text.includes('too long'),
      nativeInterface: typeof window.AncestralNative,
      nativeMailbox: typeof window.AncestralNative?.mailRequest,
      callback: typeof window.mailResult,
      inboxModule: typeof Inbox,
      webViewVersion: navigator.userAgent.match(/Chrome\\/([0-9.]+)/)?.[1],
    };
  })()`);
  return {state, exceptions};
}
async function launch(clear = false) {
  if (socket) socket.close();
  if (port) adb("forward", "--remove", "tcp:" + port);
  adb("shell", "am", "force-stop", app);
  if (clear) assert.equal(adb("shell", "pm", "clear", app), "Success");
  adb("shell", "am", "start", "-W", "-n", app + "/.MainActivity");
  const pid = await until("Android process", () => adb("shell", "pidof", app));
  port = adb("forward", "tcp:0", "localabstract:webview_devtools_remote_" + pid);
  const endpoint = "http://127.0.0.1:" + port;
  const target = await until("Android WebView", async () => {
    try {
      const response = await fetch(endpoint + "/json/list", {signal: AbortSignal.timeout(2000)});
      return (await response.json()).find(t => t.url === home && t.webSocketDebuggerUrl);
    } catch { return null; }
  });
  const path = new URL(target.webSocketDebuggerUrl).pathname;
  socket = new WebSocket("ws://127.0.0.1:" + port + path);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, {once:true});
    socket.addEventListener("error", () => reject(Error("Could not attach to Android WebView")), {once:true});
  });
  socket.addEventListener("message", e => {
    const data = JSON.parse(e.data);
    if (data.method === "Runtime.exceptionThrown") recordException(data.params.exceptionDetails);
    if (pending.has(data.id)) pending.get(data.id)(data);
  });
  exceptions = [];
  socket.send(JSON.stringify({id: ++serial, method: "Runtime.enable"}));
  // The nav is static HTML. Wait for app.js to install the click handler and
  // complete its initial render before driving the first interaction.
  await waitSelector('nav [data-tab=home][aria-current=page]');
  await waitSelector('#main [data-region=welcome] h1');
}

async function evaluate(expression) {
  const id = ++serial;
  const message = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(Error("Android WebView stopped responding."));
    }, 6000);
    pending.set(id, result => {
      clearTimeout(timer);
      pending.delete(id);
      if (result.error || result.result?.exceptionDetails) reject(Error("Android WebView evaluation failed."));
      else resolve(result.result.result.value);
    });
  });
  socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, returnByValue: true } }));
  return message;
}

const dom = s => "document.querySelector(" + JSON.stringify(s) + ")";
const waitSelector = s => until(s, () => evaluate("Boolean(" + dom(s) + ")"));
async function click(selector) {
  await waitSelector(selector);
  await evaluate(dom(selector) + ".click()");
}
async function fill(selector, value) {
  await waitSelector(selector);
  await evaluate(`(() => {
    const element = ${dom(selector)};
    element.value = ${JSON.stringify(value)};
    element.dispatchEvent(new Event('input', {bubbles:true}));
  })()`);
}
function waitText(selector, value) {
  return until(selector + " content", () => evaluate(
    "(" + dom(selector) + "?.textContent || '').includes(" + JSON.stringify(value) + ")"
  ));
}

const messages = "nav [data-tab=messages]";
const chat = "[data-act=open-chat]";
const submit = "#editor button[type=submit]";
async function claim(phone, recovery = "") {
  await click(messages);
  await waitSelector('nav [data-tab=messages][aria-current=page]');
  await waitSelector('#mail-account');
  await click("[data-act=mail-setup]");
  await fill("#editor [name=phone]", phone);
  if (recovery) {
    await click("#editor details summary");
    await fill("#editor [name=recovery]", recovery);
  }
  await click(submit);
  await until("claim result", async () => {
    const error = await evaluate(dom("#mail-claim-error") + "?.textContent");
    if (error) throw Error("Inbox claim failed: " + error);
    return evaluate(dom("#mail-account") + "?.textContent.includes(" + JSON.stringify(phone) + ")");
  });
}

async function send(body) {
  await waitSelector('#main [data-act=mail-channel][data-id=app][aria-pressed=true]');
  await fill("#sms-body", body);
  await click("[data-act=send-message]");
  await waitText("#chat-log", body);
}

async function checkSmsGrant() {
  await click('[data-act=mail-channel][data-id=sms]');
  const prompt = '[data-act=request-sms][data-id=send]';
  await waitSelector(prompt);
  await waitText('[data-act=send-message]', 'Continue to SMS app');
  adb('shell', 'am', 'start', '-W', '-a', 'android.settings.APPLICATION_DETAILS_SETTINGS', '-d', 'package:' + app);
  try {
    adb('shell', 'pm', 'grant', app, 'android.permission.SEND_SMS');
  } catch {
    // Some system images restrict SEND_SMS to the default carrier client.
  }
  adb('shell', 'am', 'start', '-W', '-n', app + '/.MainActivity');
  await until('resumed SMS page', () => evaluate('document.visibilityState === "visible"'));
  const granted = /android\.permission\.SEND_SMS: granted=true(?:[,\s]|$)/.test(adb('shell', 'dumpsys', 'package', app));
  if (granted) {
    await until('SMS grant reflected after Settings', () => evaluate('!' + dom(prompt)));
    await waitText('[data-act=send-message]', 'Send SMS');
    console.log('PASS real Android SEND_SMS grant removed the permission prompt on returning from Settings');
  } else {
    await waitSelector(prompt);
    await waitText('[data-act=send-message]', 'Continue to SMS app');
    console.log('RESTRICTED emulator kept SEND_SMS denied. Verified external-composer action and permission control.');
  }
  // This check stops at the enabled button. It never dispatches a carrier text.
}

async function openWaitingRequest(phone, label) {
  const selector = '[data-act=mail-add][data-id="' + phone + '"]';
  await waitSelector(selector);
  assert.equal(await evaluate("Boolean(" + dom(chat) + ")"), false);
  await click(selector);
  assert.equal(await evaluate(dom("#editor [name=phone]") + ".value"), phone);
  await fill("#editor [name=name]", label);
  await click(submit);
}

try {
  await launch();
  await claim(sender);
  await click("[data-act=mail-key]");
  await waitSelector("#mail-key code");
  const recovery = await evaluate(dom("#mail-key code") + ".textContent");
  assert(/^[A-Za-z0-9_-]{32,128}$/.test(recovery));
  await click(submit);
  await click("nav [data-tab=family]");
  await click("[data-act=add-person]");
  await fill("#editor [name=name]", "Test recipient");
  await fill("#editor [name=phone]", recipient);
  await click(submit);
  await click(messages);
  await click(chat);
  await waitText("#mail-status", "hasn’t joined");
  await send(letter);
  console.log("PASS sender queued a letter for an unregistered number in the Android app");
  await checkSmsGrant();

  await launch(true);
  await claim(recipient);
  await openWaitingRequest(sender, "Test sender");
  await waitText("#chat-log", letter);
  await send(reply);
  console.log("PASS fresh recipient claimed their number, added the waiting sender and replied");

  await launch();
  await click(messages);
  await waitText("#mail-account", recipient);
  await click(chat);
  await waitText("#chat-log", letter);
  await waitText("#chat-log", reply);
  console.log("PASS inbox identity, family contact and both messages survived a cold restart");

  await launch(true);
  await claim(sender, recovery);
  await openWaitingRequest(recipient, "Test recipient");
  await waitText("#chat-log", letter);
  await waitText("#chat-log", reply);
  console.log("PASS recovered sender opened the recipient’s reply after clearing app storage");
} catch (error) {
  try { console.error("Android inbox diagnostics:", JSON.stringify(await diagnostics())); }
  catch { console.error("Android WebView diagnostics unavailable.", JSON.stringify(exceptions)); }
  throw error;
} finally {
  if (socket) socket.close();
  if (port) adb("forward", "--remove", "tcp:" + port);
}
