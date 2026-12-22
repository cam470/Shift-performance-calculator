const t = ms => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
(async () => {
  const s = await chrome.storage.sync.get(null);
  const { history = [] } = await chrome.storage.local.get("history");
  document.getElementById("watch").textContent = s.watchDownloads === false ? "Off" : "On";
  document.getElementById("auto").textContent = s.autoExport ? `Every ${s.everyMin} min` : "Not set up yet";
  document.getElementById("app").textContent = (s.appUrl || "").replace(/^https?:\/\//, "").slice(0, 40);
  const words = { seen: "Saw", sent: "Sent", read: "Couldn't read", auto: "Auto export" };
  if (history.length) document.getElementById("hist").innerHTML = history.slice(0, 12).map(h =>
    `<li><b>${t(h.at)}</b> ${words[h.what] || h.what}${h.files ? ": " + h.files.join(", ") : ""}${h.ok === false ? ` <span class="bad">· ${h.msg || "failed"}</span>` : h.ok ? ` <span class="ok">· done</span>` : ""}</li>`).join("");
  document.getElementById("open").onclick = () => chrome.tabs.create({ url: s.appUrl });
  document.getElementById("opts").onclick = () => chrome.runtime.openOptionsPage();
})();
