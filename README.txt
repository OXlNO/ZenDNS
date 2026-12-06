ZenDNS - switch your DNS in one click (Windows)

For normal users
---------------
1. Download "ZenDNS-Setup-x.y.z.exe" from the Releases page on GitHub.
2. Double-click it and accept the administrator prompt.
   (Administrator rights are needed because changing DNS is a system-wide
   setting.)
3. Open ZenDNS from the Start menu or the desktop shortcut.

There is also "ZenDNS-Portable-x.y.z.exe". It needs no install, but Windows
unpacks it to a temporary folder on every launch, so it opens more slowly.
Use the installer unless you have a reason not to.

The full guide, including all settings and keyboard shortcuts, is in
README.md.

For developers
--------------
1. Install Node.js (LTS version) from https://nodejs.org
2. Run "npm install" once in this folder.
3. Run "npm run build". You get, in the "dist" folder:
   - "ZenDNS-Setup-x.y.z.exe"    installer (opens fast every time - recommended)
   - "ZenDNS-Portable-x.y.z.exe" portable (no install, slower to open)
   - "checksums.txt"              SHA-256 checksums for both files

Other commands:
   npm start            run the app from this folder
   npm test             run the automatic checks
   npm run icons        redraw the app icon
   npm run bitmaps      redraw the installer artwork
   npm run checksums    rewrite the SHA-256 checksums

Notes
-----
- Start with Windows uses a scheduled task (ZenDNS) because the app needs
  administrator rights. The uninstaller removes it again. Turn it off in
  Settings, or delete the task in Task Scheduler.
- Encrypted DNS (DoH) needs Windows 11. Check it with:  netsh dns show encryption
- Your list, favorites and settings are stored in %APPDATA%\ZenDNS\zendns.json
- The activity log is in the same folder; "Open log" in Settings opens it.
