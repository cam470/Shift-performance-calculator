/* Runs inside ITMS pages, in the page itself. Some sites build an export
   in the browser and "download" it from a temporary blob: address, which
   the extension can't fetch afterwards. This catches the file as the page
   saves it and passes a copy to itms.js. It changes nothing on the page. */
(() => {
  const RE = /(in_transit|insite_report_delivered)[^\/\\]*\.(xlsx|csv)$/i;
  const sent = new Set();
  const send = async (href, name) => {
    if (sent.has(href)) return; sent.add(href);
    try {
      const buf = await (await fetch(href)).arrayBuffer();
      window.postMessage({ type: "shift-report:itms-blob", name, buf }, location.origin);
    } catch (e) {}
  };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function(){
    try { if (this.download && RE.test(this.download) && /^(blob|data):/.test(this.href)) send(this.href, this.download); } catch (e) {}
    return click.apply(this, arguments);
  };
  document.addEventListener("click", e => {
    const a = e.target && e.target.closest && e.target.closest("a[download]");
    if (a && RE.test(a.download) && /^(blob|data):/.test(a.href)) send(a.href, a.download);
  }, true);
})();
