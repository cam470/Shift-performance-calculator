# Shift Report ITMS sync (Chrome extension)

Sends ITMS exports to Shift Report the moment they download, and pops up
Shift Report's risk alerts as Chrome notifications.

## Try it (on your own Mac)
1. Download this folder (`chrome-extension`) to your Mac.
2. In Chrome go to `chrome://extensions`, turn on **Developer mode** (top right),
   press **Load unpacked** and pick the folder.
3. Click the extension's icon, then **Settings**:
   - Shift Report address: leave as the test copy for now.
   - ITMS address: paste it from ITMS's address bar, press **Save**, then **Allow ITMS**.
4. Open Shift Report (the test copy) and sign in.
5. In ITMS, export **In delivery** and **Delivered**. Within a few seconds they
   appear on Shift Report's Risk tab, and the Shift tab's actual volume and
   drivers fill in.

## Not done yet
- Exporting from ITMS by itself on a timer: needs a look at ITMS's export
  buttons first (`itms.js`, `export-now`).
