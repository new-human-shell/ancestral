import assert from "node:assert/strict";
import {fileURLToPath} from 'node:url';
import { execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const app = "org.rootenterprise.ancestral";
const home = "https://appassets.androidplatform.net/index.html";
const sender = "+12025550151", recipient = "+12025550152";
const letter = "A letter written before your next visit.";
const reply = "I found it after restoring my inbox.";
const adb = (...args) => execFileSync("adb", args, { encoding: "utf8", timeout: 20000, stdio: "pipe" }).trim();
class TransportFailure extends Error {}

function deviceOnline() {
  try { return adb("get-state") === "device"; }
  catch { return false; }
}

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
function detach() {
  // Losing the emulator also removes its forward. A failed teardown must
  // never replace the original WebView error, or remove a subsequent port.
  const previous = port;
  port = undefined;
  try { socket?.close(); } catch { console.warn("Android debugger socket already unavailable."); }
  socket = undefined;
  if (previous) {
    try { adb("forward", "--remove", "tcp:" + previous); }
    catch { console.warn("Android debugger forward already unavailable."); }
  }
}
function recordException(details) {
  if (!details || exceptions.length >= 8) return;
  const frame = details.stackTrace?.callFrames?.[0];
  const file = (frame?.url || details.url || "").split("/").pop();
  exceptions.push({
    name: /^[A-Za-z]+Error$/.test(details.exception?.className) ? details.exception.className : "JavaScript exception",
    file: /^[a-z0-9-]+\.(js|html)$/.test(file) ? file : "unknown",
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
      admitted: window.FarmFamilyKeys?.authorized(),
      gameOpen: window.FarmGame?.isOpen(),
      modalKind: document.querySelector("#modal")?.dataset.kind,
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
  const access = await evaluate('JSON.parse(AncestralNative.smsAccess())');
  const top = adb('shell', 'dumpsys', 'activity', 'activities').match(/(?:mResumedActivity|topResumedActivity)[^\n]*? ([\w.]+\/[\w.]+)/);
  const nodes = adb('exec-out','uiautomator','dump','/dev/tty').match(/<node\s[^>]+>/g) || [];
  const rolesUi = [...new Set(nodes.filter(tag => /package="(?:com\.google\.android|com\.android)\.permissioncontroller"/.test(tag))
    .map(tag => [tag.match(/resource-id="([\w.:/]+)"/)?.[1], tag.match(/text="(Ancestral|Messages|Set as default|Allow|OK|Cancel)"/i)?.[1]].filter(Boolean).join(' ')).filter(Boolean))];
  return {state, exceptions, roleAvailable:access.roleAvailable,roleHeld:access.roleHeld,top:top?.[1],rolesUi};
}
async function attach(clear) {
  detach();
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
  const attached = socket;
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, {once:true});
    socket.addEventListener("error", () => reject(new TransportFailure("Could not attach to Android WebView")), {once:true});
  });
  socket.addEventListener("message", e => {
    const data = JSON.parse(e.data);
    if (data.method === "Runtime.exceptionThrown") recordException(data.params.exceptionDetails);
    if (pending.has(data.id)) pending.get(data.id)(data);
  });
  socket.addEventListener("close", () => {
    if (attached === socket) for (const finish of pending.values()) finish(null);
  });
  exceptions = [];
  // The debugger socket can appear while the renderer is still parsing the
  // offline scripts on a cold emulator. Wait for its first acknowledgement.
  console.log('Android WebView attached. Waiting for the farm.');
  await command("Runtime.enable", {});
  await until('playable farm', () => evaluate(`
    document.readyState !== 'loading' && window.FarmGame?.isOpen() &&
    document.querySelector('#farm-right')?.getBoundingClientRect().width > 0
  `));
}

async function launch(clear = false, walk = false, story = false) {
  try { await attach(clear); }
  catch (error) {
    // A cold renderer can exit before its first acknowledgement. Retry only
    // startup, before a tap or a message, and never clear storage twice.
    if (!(error instanceof TransportFailure) || !deviceOnline()) throw error;
    console.warn("Android renderer lost during startup. Retrying attachment once.");
    await attach(false);
  }
  console.log('Android farm ready.');
  if (walk) {
    // A saved or time-dependent start may legitimately be indoors.
    await evaluate('FarmGame.lane()');
    await until('outside walking fixture',()=>evaluate("FarmGame.inspect().scene === 'outside' && !document.querySelector('dialog[open]')"));
    const start = await evaluate('FarmGame.inspect().player.x');
    const point = await evaluate(`(() => {
      const pad = document.querySelector('#farm-right').getBoundingClientRect();
      return {x:pad.left+pad.width/2, y:pad.top+pad.height/2};
    })()`);
    await command('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[point]});
    try {
      await until('on-screen D-pad moves the self character', () => evaluate('FarmGame.inspect().player.x > ' + start));
    } finally {
      await command('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
    }
    console.log('PASS farm opens on Android and the on-screen direction pad moves the character');
  }
  if (story) return;
  await click('#farm-settings');
  await click('#kit-family');
  await waitSelector('nav [data-tab=home][aria-current=page]');
  await waitSelector('#main [data-region=welcome] h1');
}

async function command(method, params) {
  if (socket?.readyState !== WebSocket.OPEN) throw new TransportFailure("Android WebView disconnected before " + method);
  const id = ++serial;
  const message = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new TransportFailure("Android WebView stopped responding during " + method));
    }, 45000);
    pending.set(id, result => {
      clearTimeout(timer);
      pending.delete(id);
      if (!result) reject(new TransportFailure("Android WebView disconnected during " + method));
      else if (result.error || result.result?.exceptionDetails) reject(Error("Android WebView evaluation failed during " + method));
      else resolve(result.result);
    });
  });
  socket.send(JSON.stringify({id, method, params}));
  return message;
}

async function evaluate(expression) {
  const result = await command('Runtime.evaluate', {expression, returnByValue:true});
  return result.result.value;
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
// The seeded household already has three contacts with no phone number.
// Select only the fixture's peer, including after a fresh Android process.
async function savedPeer(phone) {
  const id = await evaluate('state.members.find(p=>p.phone===' + JSON.stringify(phone) + ')?.id');
  return id ? '[data-act=open-chat][data-id="' + id + '"]' : null;
}
async function openPeer(phone) {
  const selector = await savedPeer(phone);
  assert.ok(selector, 'Expected the saved emulator contact');
  await click(selector);
}
const submit = "#editor button[type=submit]";
async function restore(phone, recovery) {
  await click(messages);
  await waitSelector('nav [data-tab=messages][aria-current=page]');
  await waitSelector('#mail-account');
  await click("[data-act=mail-setup]");
  await fill("#editor [name=phone]", phone);
  await fill("#editor [name=recovery]", recovery);
  for (let attempt = 0; ; attempt++) {
    await click(submit);
    const outcome = await until('recovery result', async () => {
      const error = await evaluate(dom('#mail-claim-error') + '?.textContent');
      if (error) return {error};
      const opened = await evaluate(dom('#mail-account') + '?.textContent.includes(' + JSON.stringify(phone) + ')');
      return opened && {opened};
    });
    if (outcome.opened) return;
    if (outcome.error !== 'Could not reach your inbox. Check your connection and try again.' || attempt >= 2)
      throw Error('Inbox recovery failed: ' + outcome.error);
    await sleep(3000 * (attempt + 1));
  }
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

// Exercise Android's own role chooser and the emulator's simulated modem.
// These addresses are virtual GSM peers reserved by the Android emulator.
const gsmPeer = '+15555215556';
const unknownPeer = '+15555215558';
const role = 'android.app.role.SMS';

async function defaultSmsRole() {
  await click(messages);
  const roleButton = '[data-act=sms-role]';
  await click('#sms-default summary');
  await waitSelector(roleButton);
  await evaluate(dom(roleButton) + '.scrollIntoView({block:"center"})');
  const point = await evaluate(`(() => {
    const button = ${dom(roleButton)};
    const r = button.getBoundingClientRect();
    const x = r.left + r.width/2, y = r.top + r.height/2;
    return button.contains(document.elementFromPoint(x,y)) && {x,y};
  })()`);
  assert.ok(point, 'Default SMS button must be visible and unobstructed');
  await command('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[point]});
  await command('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  execFileSync('python3', [fileURLToPath(new URL('./choose-sms-role.py', import.meta.url))],
    {stdio:'inherit', timeout:150000});
  await until('Ancestral holds the SMS role', () =>
    evaluate('JSON.parse(AncestralNative.smsAccess()).roleHeld === true'));
  console.log('PASS Android offered Ancestral in its SMS app chooser and granted the role');
}

const systemRows = phone => evaluate('JSON.parse(AncestralNative.thread(' + JSON.stringify(phone) + '))');
async function carrierClient() {
  assert.match(adb('get-serialno'), /^emulator-\d+$/);
  assert([adb('shell','getprop','ro.boot.qemu'), adb('shell','getprop','ro.kernel.qemu')].includes('1'));
  await click('nav [data-tab=family]');
  await click('[data-act=add-person]');
  await fill('#editor [name=name]', 'Emulator SMS peer');
  await fill('#editor [name=phone]', gsmPeer);
  await click(submit);
  await defaultSmsRole();
  adb('shell', 'pm', 'grant', app, 'android.permission.POST_NOTIFICATIONS');

  const incoming = 'CarrierFixtureInbound';
  const unknown = 'CarrierFixtureOutsideFamily';
  // Leave the UI and terminate the background process without force-stopping
  // the package, so Android can relaunch its SMS_DELIVER receiver.
  adb('shell', 'input','keyevent','KEYCODE_HOME');
  adb('shell', 'am','kill',app);
  assert.match(adb('emu','sms','send',gsmPeer,incoming), /OK/);
  assert.match(adb('emu','sms','send',unknownPeer,unknown), /OK/);
  await until('default client notification for incoming SMS', () =>
    adb('shell','dumpsys','notification').split('\n').some(line =>
      line.includes('NotificationRecord(') && line.includes('pkg=' + app + ' ')));
  await launch();
  await until('incoming system SMS rows', async () => {
    const peer = await systemRows(gsmPeer), other = await systemRows(unknownPeer);
    return peer?.some(m=>m.type===1 && m.body===incoming) && other?.some(m=>m.type===1 && m.body===unknown);
  });
  assert.equal(await evaluate('state.members.some(p => p.phone===' + JSON.stringify(unknownPeer) + ')'),false);
  await click(messages);
  await openPeer(gsmPeer);
  await click('[data-act=mail-channel][data-id=sms]');
  await waitText('#chat-log', incoming);
  await click(messages);
  await openPeer(gsmPeer);
  await waitSelector('[data-id=sms][aria-pressed=true]');
  console.log('PASS cold inbound SMS persisted in system history, notified, and reopened in the saved contact’s SMS thread');

  const draft = 'ExternalDraftFixture';
  const resolver = adb('shell','cmd','package','resolve-activity','--brief',
    '-a','android.intent.action.SENDTO','-d','smsto:' + gsmPeer);
  assert(resolver.includes(app + '/'), 'SMS intent should resolve to the selected Android client');
  adb('shell','am','start','-W','-a','android.intent.action.SENDTO','-d','smsto:'+gsmPeer,'--es','sms_body',draft);
  await until('external SMS compose draft', () => evaluate(dom('#sms-body') + '?.value===' + JSON.stringify(draft)));
  assert(!(await systemRows(gsmPeer)).some(m=>m.body?.includes(draft)));
  const response = 'CarrierFixtureReply';
  await fill('#sms-body', response);
  await click('[data-act=send-message]');
  await waitSelector(submit);
  assert(!(await systemRows(gsmPeer)).some(m=>m.body?.startsWith(response)));
  await click(submit);
  const result = await until('one finalized outgoing emulator SMS in the system provider', async () => {
    const rows = (await systemRows(gsmPeer) || []).filter(m => m.body?.startsWith(response));
    assert(rows.length<=1, 'Duplicate outgoing SMS');
    return rows.length===1 && [2,5].includes(rows[0].type) && rows[0];
  }, 75000);
  await waitText('#chat-log', response);
  console.log('PASS external SENDTO opened a draft only. Confirmed emulator reply recorded once with '
    + (result.type===2?'sent':'failed') + ' system status');

  await click('[data-act=mail-channel][data-id=app]');
  await click(messages);
  await openPeer(gsmPeer);
  await waitSelector('[data-id=app][aria-pressed=true]');
  adb('shell','cmd','role','remove-role-holder','--user','0',role,app);
  await launch();
  assert.equal(await evaluate('JSON.parse(AncestralNative.smsAccess()).roleHeld'),false);
  await click(messages);
  await click('#sms-default summary');
  await waitSelector('[data-act=sms-role]');
  console.log('PASS role revocation reflected and in-app messaging remained available');
}

async function openWaitingRequest(phone, label) {
  const selector = '[data-act=mail-add][data-id="' + phone + '"]';
  await waitSelector(selector);
  assert.equal(await savedPeer(phone), null, 'Unknown sender must stay in requests');
  await click(selector);
  assert.equal(await evaluate(dom("#editor [name=phone]") + ".value"), phone);
  await fill("#editor [name=name]", label);
  await click(submit);
}

// No injected clock, animation overrides, or bypass of the story buttons.
async function storyRealTime() {
  const visible = (selector, label = null) => `(() => {
    const node = Array.from(document.querySelectorAll(${JSON.stringify(selector)})).find(
      el => !el.disabled && el.getBoundingClientRect().width && el.getBoundingClientRect().height &&
      (${JSON.stringify(label)}===null || el.textContent.trim()===${JSON.stringify(label)}));
    if (!node) return null;
    node.scrollIntoView({block:'nearest',inline:'nearest'});
    const r=node.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    return node.contains(document.elementFromPoint(x,y)) && {x,y};
  })()`;
  const tap = async (selector, label = null) => {
    const point = await until(label || selector, () => evaluate(visible(selector,label)));
    await command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const reveal = () => until('real-time dialogue reveal', () => evaluate(
    "!CSS.highlights?.has('farm-unread')"), 25000);
  await launch(true,false,true);
  await evaluate("FarmLife.set('sixMusic','silent'); FarmSixQuest.open()");
  await waitSelector('.six-progress');
  await tap('[data-new-run]');
  await tap('.six-confirm button','Manual saves only');
  await waitText('.six-speech p','COVID');
  assert.equal(await evaluate("CSS.highlights.has('farm-unread')"),true,'Dialogue must type out at normal speed');
  const began = Date.now();
  await reveal();
  assert(Date.now()-began>500,'Opening text appeared instantly');
  await tap('button[aria-label="Story saves"]');
  await tap('[data-manual-save]');
  await waitSelector('[data-save-id] img');
  assert.equal(await evaluate(dom('[data-save-id] img')+".getAttribute('data-thumb-kind')"),'captured');
  assert(await evaluate(dom('[data-save-id] img')+".src.startsWith('data:image/jpeg')"));
  const id=await evaluate(dom('[data-save-id]')+".dataset.saveId");
  await evaluate('FarmSixQuest.open()');
  await waitSelector('.six-progress');
  await tap('[data-save-id="'+id+'"]');
  await waitSelector('.six-confirm');
  await tap('.six-confirm button','Load selected save');
  await waitText('.six-speech p','COVID');
  const history=await evaluate('JSON.stringify(FarmSixProgress.entries())');
  await evaluate("FarmSixQuest.open('waterloo')");
  await waitText('.six-pct b','TEST');
  await waitText('.six-speech h3','Ramya');
  await reveal();
  await tap('.six-controls button','Find the phone');
  await until('Waterloo shares the farm deck',()=>evaluate(
    "!!document.querySelector('.six-game[data-deck]') && !!document.querySelector('#farm-game.cartridge .farm-deck')?.getBoundingClientRect().height"));
  await evaluate("FarmSixQuest.open('school')");
  for(let n=0;n<25;n++){
    if(await evaluate("!!document.querySelector('.six-game[data-six=field]')"))break;
    await reveal();
    await tap('.six-controls button');
    await sleep(350);
  }
  await waitSelector('.six-game[data-six=field]');
  assert(await evaluate("!!document.querySelector('#farm-game.cartridge .farm-deck')?.getBoundingClientRect().height"));
  assert.equal(await evaluate('JSON.stringify(FarmSixProgress.entries())'),history);
  await evaluate("FarmSixQuest.open('wing')");
  await waitText('.six-pct b','TEST');
  await waitText('.six-speech p','Sorry');
  await reveal();
  assert.equal(await evaluate('JSON.stringify(FarmSixProgress.entries())'),history);
  assert.deepEqual(exceptions,[],'Unexpected Android WebView exceptions during story');
  console.log('PASS Android real-time opening, intentional thumbnail save/load, Waterloo and school touch controls, and final rehearsal isolation');
}

let phase = "carrier and role";
try {
  // Keep the same 411 x 823 dp viewport with fewer software-rendered pixels.
  adb('shell','wm','size','540x1080');
  adb('shell','wm','density','210');
  adb('shell','svc','power','stayon','true');
  adb('shell','input','keyevent','KEYCODE_WAKEUP');
  adb('shell','wm','dismiss-keyguard');
  await launch(false, true);
  await carrierClient();
  phase = "sender setup";
  console.log('Checking the sender on fresh app storage.');
  await launch(true);
  await restore(sender,"a".repeat(43));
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
  await openPeer(recipient);
  await waitText("#mail-status", "has an Ancestral inbox");
  await send(letter);
  console.log("PASS sender left a letter in an existing inbox in the Android app");
  phase = "SMS grant";
  await checkSmsGrant();

  phase = "recipient recovery";
  await launch(true);
  await restore(recipient,"b".repeat(43));
  await openWaitingRequest(sender, "Test sender");
  await waitText("#chat-log", letter);
  await send(reply);
  console.log("PASS recipient recovered their inbox, added the waiting sender and replied");

  phase = "cold restart";
  await launch();
  await click(messages);
  await waitText("#mail-account", recipient);
  await openPeer(sender);
  await waitText("#chat-log", letter);
  await waitText("#chat-log", reply);
  console.log("PASS inbox identity, family contact and both messages survived a cold restart");

  phase = "sender recovery";
  await launch(true);
  await restore(sender, recovery);
  await openWaitingRequest(recipient, "Test recipient");
  await waitText("#chat-log", letter);
  await waitText("#chat-log", reply);
  console.log("PASS recovered sender opened the recipient’s reply after clearing app storage");
  phase = "story";
  await storyRealTime();
} catch (error) {
  const online = deviceOnline();
  console.error("Android inbox failure during", phase, "ADB online:", online);
  // Signal a retry only for confirmed transport loss. Product assertions,
  // timeouts on a responsive device and JavaScript failures stay fatal.
  if (!online && (error instanceof TransportFailure || error.message === "Timed out at Android WebView" ||
      /^Command failed: adb /.test(error.message))) {
    console.error(error instanceof TransportFailure ? error.message : "Lost Android emulator transport.");
    process.exitCode = 75;
  } else {
    try { console.error("Android inbox diagnostics:", JSON.stringify(await diagnostics())); }
    catch { console.error("Android WebView diagnostics unavailable.", JSON.stringify(exceptions)); }
    throw error;
  }
} finally {
  detach();
}
