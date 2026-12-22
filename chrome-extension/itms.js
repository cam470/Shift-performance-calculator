/* Runs on ITMS pages alongside itms-main.js. Forwards exports the page
   builds itself to the extension, and (next step) will press the two
   export buttons when the timer asks. */
window.addEventListener("message", e => {
  if (e.source !== window || !e.data || e.data.type !== "shift-report:itms-blob") return;
  const u8 = new Uint8Array(e.data.buf); let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  chrome.runtime.sendMessage({ type: "itms-file", name: e.data.name, b64: btoa(s) }).catch(() => {});
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type !== "export-now") return;
  // To do once we've seen ITMS: open the in-delivery and delivered reports
  // and press Export on each. The downloads are then caught as usual.
  reply({ ok: false, msg: "Automatic export isn't set up yet" });
});
