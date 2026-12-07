/* TomTom API key for the Routes map: live traffic layer and ETA with
   traffic for each driver's split.

   This file is committed to the repo on purpose. The key is locked to
   https://cam470.github.io/* by an HTTP-referrer restriction in the
   TomTom developer dashboard, so it cannot be used from any other
   site, and the Freemium plan has no credit card attached — if usage
   ever hits the free cap the API returns 429 and nothing is billed.

   To rotate the key: developer.tomtom.com -> My Dashboard -> your app
   -> regenerate. Paste the new value below and push. */
export const tomtomKey = "OhnT7DwxYNtCnh01yeq2s87rhY6kwTjW";

/* The depot each round starts and ends at. Leave empty to leave
   depot drive out of the ETA. */
export const depotPostcode = "B66 1BT";
