/* Shift Report ITMS sync: the background worker.

   What it does today
   - Watches Chrome's downloads. When an ITMS "in delivery" or "delivered"
     export finishes downloading, it gets the file and hands it to the
     Shift Report tab, which uploads it exactly as if you'd pressed Upload.
   - Turns Shift Report's risk alerts into Chrome notifications, so they
     pop up even when Shift Report isn't the tab in front.

   What comes next (once we've looked at ITMS together)
   - Pressing the two exports by itself every few minutes in shift hours,
     so nobody has to. The timer below is ready for it; itms.js will do the
     clicking once we know what ITMS's export buttons look like.

   No passwords are stored. It uses the ITMS and Shift Report sign-ins
   that are already open in this Chrome. */

const DEFAULTS = {
  appUrl: "https://cam470.github.io/Shift-performance-calculator/preview-risk/",
  itmsUrl: "",                 // e.g. https://itms.example.com — set on the options page
  watchDownloads: true,
  autoExport: false,           // switched on once itms.js knows how to export
  everyMin: 15,
  from: "05:30", to: "22:30"   // only works inside these hours
};
// ITMS names its exports like in_transit1797925992035.xlsx and
// insite_report_delivered1797925954186.xlsx
const EXPORT_RE = /(in_transit|insite_report_delivered)[^\/\\]*\.(xlsx|csv)$/i;

const settings = async () => Object.assign({}, DEFAULTS, await chrome.storage.sync.get(null));
async function log(entry){
  const { history = [] } = await chrome.storage.local.get("history");
  history.unshift(Object.assign({ at: Date.now() }, entry));
  await chrome.storage.local.set({ history: history.slice(0, 30), last: history[0] });
}
const toB64 = buf => {
  const u8 = new Uint8Array(buf); let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};
const baseName = p => String(p || "").split(/[\\/]/).pop();

/* ---------- files waiting to go ----------
   The two exports usually arrive a few seconds apart, so files are held
   for a moment and sent together. */
let pending = [], sendTimer = null;
function queue(file){
  pending = pending.filter(f => f.kind !== file.kind).concat(file);   // a newer one of the same kind replaces the older
  clearTimeout(sendTimer);
  sendTimer = setTimeout(flush, 6000);
}
async function flush(){
  const files = pending; pending = [];
  if (!files.length) return;
  try {
    const res = await deliver(files);
    await log({ what: "sent", files: files.map(f => f.name), ok: res.ok, msg: res.msg });
    if (!res.ok) notify("Couldn't send to Shift Report", res.msg || "Open Shift Report and drop the files in by hand.");
  } catch (e){
    await log({ what: "sent", files: files.map(f => f.name), ok: false, msg: String(e.message || e) });
    notify("Couldn't send to Shift Report", String(e.message || e));
  }
}

/* ---------- handing files to Shift Report ----------
   Uses an open Shift Report tab, or opens one (pinned, in the background).
   You need to be signed in there. */
async function appTab(){
  const { appUrl } = await settings();
  const tabs = await chrome.tabs.query({});
  let tab = tabs.find(t => t.url && t.url.startsWith(appUrl));
  if (!tab){
    tab = await chrome.tabs.create({ url: appUrl, active: false, pinned: true });
    await new Promise(res => {
      const done = (id, info) => { if (id === tab.id && info.status === "complete"){ chrome.tabs.onUpdated.removeListener(done); res(); } };
      chrome.tabs.onUpdated.addListener(done);
      setTimeout(res, 20000);
    });
  }
  return tab;
}
async function deliver(files){
  const tab = await appTab();
  // The page needs a moment after loading to sign in; try a few times
  for (let i = 0; i < 8; i++){
    try {
      const res = await chrome.tabs.sendMessage(tab.id, { type: "deliver", files: files.map(f => ({ name: f.name, b64: f.b64, at: f.at })) });
      if (res && res.ok) return res;
      if (res && res.msg && !/not ready|not signed in/i.test(res.msg)) return res;
    } catch (e) {}
    await new Promise(r => setTimeout(r, 2500));
  }
  return { ok: false, msg: "Shift Report didn't answer. Check you're signed in on " + (await settings()).appUrl };
}

/* ---------- watching downloads ---------- */
chrome.downloads.onChanged.addListener(async delta => {
  if (!delta.state || delta.state.current !== "complete") return;
  const s = await settings(); if (!s.watchDownloads) return;
  const [item] = await chrome.downloads.search({ id: delta.id });
  if (!item) return;
  // The saved file's name, or failing that the name in its web address
  const fromUrl = (() => { try { return decodeURIComponent(new URL(item.finalUrl || item.url).pathname.split("/").pop()); } catch (e) { return ""; } })();
  const name = [baseName(item.filename), fromUrl].find(n => EXPORT_RE.test(n));
  if (!name) return;
  await log({ what: "seen", files: [name] });
  try {
    const url = item.finalUrl || item.url;
    if (!/^https?:/i.test(url)) throw new Error("made in the page");   // blob: or data: — itms.js catches those instead
    const r = await fetch(url, { credentials: "include" });
    if (!r.ok) throw new Error("ITMS said " + r.status);
    queue({ name, kind: /delivered/i.test(name) ? "D" : "T", b64: toB64(await r.arrayBuffer()), at: item.startTime ? Date.parse(item.startTime) : Date.now() });
  } catch (e){
    // Most likely the extension isn't allowed to read that address yet, or
    // ITMS makes the file inside the page. Either way, say so plainly.
    await log({ what: "read", files: [name], ok: false, msg: String(e.message || e) });
    notify("Saw an ITMS export but couldn't read it", "Open the extension's options and allow your ITMS address, or drop the file into Shift Report.");
  }
});

/* ---------- messages from the pages ---------- */
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  (async () => {
    if (msg.type === "alert"){ notify(msg.title, msg.body); reply({ ok: true }); return; }
    if (msg.type === "itms-file"){                       // from itms.js, when ITMS builds the file in the page
      if (!EXPORT_RE.test(msg.name)){ reply({ ok: false }); return; }
      await log({ what: "seen", files: [msg.name] });
      queue({ name: msg.name, kind: /delivered/i.test(msg.name) ? "D" : "T", b64: msg.b64, at: Date.now() });
      reply({ ok: true }); return;
    }
    if (msg.type === "send-now"){ clearTimeout(sendTimer); await flush(); reply({ ok: true }); return; }
    if (msg.type === "setup-itms"){ reply(await setupItms()); return; }
    reply({ ok: false });
  })();
  return true;
});

function notify(title, body){
  chrome.notifications.create("", { type: "basic", iconUrl: "icons/icon-128.png", title: String(title).slice(0, 120), message: String(body || "").slice(0, 300), priority: 2 });
}
chrome.notifications.onClicked.addListener(async () => { const t = await appTab(); chrome.tabs.update(t.id, { active: true }); chrome.windows.update(t.windowId, { focused: true }); });

/* ---------- ITMS pages ----------
   Once you've set your ITMS address (and allowed it), itms.js runs on its
   pages. It catches exports that ITMS builds inside the page, and later
   will press the export buttons on a timer. */
async function setupItms(){
  const { itmsUrl } = await settings();
  if (!itmsUrl) return { ok: false, msg: "Add your ITMS address first" };
  const origin = new URL(itmsUrl).origin + "/*";
  if (!(await chrome.permissions.contains({ origins: [origin] }))) return { ok: false, msg: "Allow the ITMS address first" };
  try { await chrome.scripting.unregisterContentScripts({ ids: ["itms-main", "itms"] }); } catch (e) {}
  await chrome.scripting.registerContentScripts([
    { id: "itms-main", matches: [origin], js: ["itms-main.js"], runAt: "document_start", world: "MAIN", allFrames: true },
    { id: "itms", matches: [origin], js: ["itms.js"], runAt: "document_idle", allFrames: true }
  ]);
  return { ok: true, msg: "Set up. Reload any open ITMS tabs." };
}

/* ---------- the timer for automatic exports (off for now) ---------- */
chrome.alarms.create("tick", { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async a => {
  if (a.name !== "tick") return;
  const s = await settings(); if (!s.autoExport || !s.itmsUrl) return;
  const now = new Date(), hhmm = now.toTimeString().slice(0, 5);
  if (hhmm < s.from || hhmm > s.to) return;
  const { lastAuto = 0 } = await chrome.storage.local.get("lastAuto");
  if (Date.now() - lastAuto < s.everyMin * 60000 - 20000) return;
  await chrome.storage.local.set({ lastAuto: Date.now() });
  const tabs = await chrome.tabs.query({ url: new URL(s.itmsUrl).origin + "/*" });
  if (!tabs.length){ await log({ what: "auto", ok: false, msg: "No ITMS tab open" }); return; }
  try {
    const res = await chrome.tabs.sendMessage(tabs[0].id, { type: "export-now" });
    await log({ what: "auto", ok: !!(res && res.ok), msg: res && res.msg });
  } catch (e){ await log({ what: "auto", ok: false, msg: "ITMS tab didn't answer. Reload it." }); }
});

chrome.runtime.onInstalled.addListener(async () => { await chrome.storage.sync.set(Object.assign({}, DEFAULTS, await chrome.storage.sync.get(null))); });
