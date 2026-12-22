/* Runs inside Shift Report. Passes files from the extension to the page,
   and the page's risk alerts back to the extension. */
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type !== "deliver") return;
  if (document.documentElement.dataset.shiftReport !== "ready"){ reply({ ok: false, msg: "Shift Report not ready" }); return; }
  const id = Math.random().toString(36).slice(2);
  const onAck = e => {
    if (e.source !== window || !e.data || e.data.type !== "shift-report:itms-ack" || e.data.id !== id) return;
    window.removeEventListener("message", onAck); clearTimeout(t);
    reply({ ok: !!e.data.ok, msg: e.data.msg });
  };
  const t = setTimeout(() => { window.removeEventListener("message", onAck); reply({ ok: false, msg: "Shift Report didn't answer" }); }, 30000);
  window.addEventListener("message", onAck);
  window.postMessage({ type: "shift-report:itms-files", id, files: msg.files }, location.origin);
  return true;
});
window.addEventListener("message", e => {
  if (e.source !== window || !e.data || e.data.type !== "shift-report:alert") return;
  chrome.runtime.sendMessage({ type: "alert", title: e.data.title, body: e.data.body }).catch(() => {});
});
