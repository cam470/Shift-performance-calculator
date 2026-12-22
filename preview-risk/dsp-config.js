/* Standing DSP → route-number assignment at this station.
   Order and mapping change rarely; edit here if a route ever moves to
   another DSP. Totals must line up with routes-config.js (routes 1..10).
   Short codes: ein = Einvoicing, ind = Independent Reworks, h2o = H2O.
*/
window.DSPS = [
  { code: "ein", name: "Einvoicing",          routes: [1, 2, 6] },
  { code: "ind", name: "Independent Reworks", routes: [4, 5, 7, 8, 9] },
  { code: "h2o", name: "H2O",                 routes: [3, 10] }
];
window.DSP_BY_ROUTE = (function(){
  const m = {};
  window.DSPS.forEach(d => d.routes.forEach(r => { m[r] = d.code; }));
  return m;
})();
