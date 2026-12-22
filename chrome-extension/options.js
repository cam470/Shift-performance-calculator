const ids = ["appUrl", "itmsUrl", "watchDownloads", "autoExport", "everyMin", "from", "to"];
const $ = id => document.getElementById(id);
const say = m => { $("msg").textContent = m; };
(async () => {
  const s = await chrome.storage.sync.get(null);
  ids.forEach(k => { const el = $(k); if (el.type === "checkbox") el.checked = !!s[k]; else el.value = s[k] ?? ""; });
})();
$("save").onclick = async () => {
  const s = {};
  ids.forEach(k => { const el = $(k); s[k] = el.type === "checkbox" ? el.checked : el.type === "number" ? Number(el.value) || 15 : el.value.trim(); });
  if (s.appUrl && !s.appUrl.endsWith("/")) s.appUrl += "/";
  await chrome.storage.sync.set(s);
  say("Saved");
};
$("allow").onclick = async () => {
  const v = $("itmsUrl").value.trim();
  let origin; try { origin = new URL(v).origin + "/*"; } catch (e) { return say("Put the ITMS address in first"); }
  await chrome.storage.sync.set({ itmsUrl: v });
  const ok = await chrome.permissions.request({ origins: [origin] });
  if (!ok) return say("Not allowed. The extension can't read ITMS downloads without it.");
  const res = await chrome.runtime.sendMessage({ type: "setup-itms" });
  say(res && res.msg ? res.msg : "Allowed");
};
