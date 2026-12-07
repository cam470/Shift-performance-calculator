/* =====================================================================
   ROUTES for Shift Report
   Keep this file in the same folder as index.html.

   To change a route, move the postcode district into the right list.
   Routes marked standalone: true always win if a district is listed twice.
   Any district not listed anywhere shows as "Not on a route".
   ===================================================================== */

window.ROUTE_PLANNING = {
  routes: [
    { num: 1, name: "North",
      districts: ["B19", "B20", "B21", "B23", "B24", "B35", "B42", "B43", "B44", "B46", "B66", "B71", "B72", "B73", "B74", "B75", "B76", "B77", "B78", "B79"] },
    { num: 2, name: "East & Solihull",
      districts: ["B8", "B9", "B25", "B26", "B33", "B34", "B36", "B37", "B90", "B91", "B92", "B93"] },
    { num: 3, name: "South",
      districts: ["B31", "B38", "B45", "B47", "B48", "B49", "B50", "B60", "B61", "B80", "B94", "B95", "B96", "B97", "B98"] },
    { num: 4, name: "West",
      districts: ["B17", "B30", "B32", "B62", "B63", "B64", "B65", "B67", "B68", "B69", "B70"] },
    { num: 5, name: "Central",
      districts: ["B2", "B3", "B4", "B6", "B7", "B16", "B18"] },
    { num: 6, name: "B29", districts: ["B29"], standalone: true },
    { num: 7, name: "B15", districts: ["B15"], standalone: true },
    { num: 8, name: "B1",  districts: ["B1"],  standalone: true },
    { num: 9, name: "B5",  districts: ["B5"],  standalone: true },
    { num: 10, name: "South East",
      districts: ["B10", "B11", "B12", "B13", "B14", "B27", "B28"] }
  ]
};
