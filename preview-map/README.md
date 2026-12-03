# Temporary: map test copy

A copy of the `feature/routes-map` branch, served next to the live app so the
map can be tried on a real phone before it goes live.

- Live app:  /Shift-performance-calculator/
- This copy: /Shift-performance-calculator/preview-map/

Differences from the branch, for this copy only:
- no service worker (it would share the live app's offline cache)
- the shift draft, Live ops, forecast and route splits are saved under
  `preview:` keys, so testing here cannot overwrite a real shift
- training photos are read from the live folder, so they aren't duplicated

Training progress still writes to the real Firebase record, so don't tick off
training modules in here.

Rebuild with /tmp/mkpreview.sh after changing the branch. Delete this whole
folder once the map is merged.
