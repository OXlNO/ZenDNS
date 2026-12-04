ZenDNS - switch your DNS in one click (Windows)

1. Install Node.js (LTS version) from https://nodejs.org
2. Double-click start.bat and accept the administrator prompt.
   The first run installs what the app needs, then ZenDNS opens.
3. To make the app files, double-click build.bat. In the "dist" folder you get:
   - "ZenDNS-Setup-x.y.z.exe"   installer (branded wizard, Start menu and desktop shortcut). Opens in about a second every time. Recommended.
   - "ZenDNS-Portable-x.y.z.exe" portable. No install, but Windows unpacks the whole app to a
                                temporary folder on every launch, so it opens more slowly.

Notes
- Start with Windows uses a scheduled task (ZenDNS) because the app needs administrator rights.
  Turn it off in Settings, or delete the task in Task Scheduler.
- Encrypted DNS (DoH) needs Windows 11. Check it with:  netsh dns show encryption
- Your list, favorites and settings are stored in %APPDATA%\ZenDNS\zendns.json
