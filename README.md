# ZenDNS — switch your DNS in one click

ZenDNS is a small Windows app that lets you change which DNS server your
computer uses. It is useful when a server is slow, when you want encrypted
(DoH) lookups, or when you want to block ads and trackers by DNS alone.

**Version 1.5.0** · Windows 10 and 11 · English and Persian

---

## Installing it (for normal users)

1. Go to the **Releases** page of the project on GitHub.
2. Download **ZenDNS-Setup-1.5.0.exe** (the installer).
3. Double-click it and accept the administrator prompt. Windows asks for
   administrator rights because changing DNS settings is a system-wide
   change that only an administrator can make.
4. Open ZenDNS from the Start menu or the desktop shortcut.

There is also a **portable** file, `ZenDNS-Portable-1.5.0.exe`. It needs no
install, but Windows unpacks it to a temporary folder every time it starts,
so it opens more slowly. Use the installer unless you have a reason not to.

> **Tip — verify the download.** Each release includes a `checksums.txt`
> file. If you want to confirm your copy is the one from the project, open
> PowerShell in the folder you downloaded to and run:
> `Get-FileHash .\ZenDNS-Setup-1.5.0.exe -Algorithm SHA256`
> then compare the value with the one in `checksums.txt`.

---

## Using it

The left panel shows the **status circle** and what your computer is using
right now.

| What you see | What it means |
|---|---|
| **Automatic DNS** | Your router is giving out the DNS servers. This is the normal, safe default. |
| A provider name (for example *Cloudflare*) | You picked that provider and it is active. |
| **Mixed** | You chose "all adapters" and they do not all agree. Click to see which ones differ. |
| **Provided by your router** | Automatic mode, but Windows did not report a usable address. |

Under the circle you can see the actual DNS addresses in use. Windows
sometimes reports odd placeholder IPv6 addresses (such as `fec0:0:0:ffff::1`
or `fe80::…`); ZenDNS hides those, because they are not real servers.

### The buttons on the left

- **Use automatic DNS** — go back to whatever your router provides.
- **Flush** — clear the cached lookups so the change takes effect at once.
- **Add DNS** — add your own server. Up to four addresses (IPv4 or IPv6),
  plus an optional encrypted-DNS (DoH) address.
- **Leak test** — check which servers are really answering, and whether the
  outside world sees the provider you chose.

### The list on the right

- The tabs at the top filter by kind (Global, Privacy, Regional, Gaming).
- The **magnifier** button searches. You can also press `Ctrl` + `F`.
- The **Test speed** button measures every server and sorts the list by
  speed. It runs in small batches so your computer stays responsive, and the
  button shows progress such as "12 of 44".
- The lightning bolt on a single row tests just that server.
- The **star** marks a favorite. Favorites are shown in their own group at
  the top.
- The **lock** means the server supports encrypted DNS (DoH).
- **Apply** switches to that server. The active server shows **In use**.

### Keyboard shortcuts

| Key | What it does |
|---|---|
| `Ctrl` + `F` | Search the list |
| `Ctrl` + `T` | Test all servers |
| `Enter` | Apply the selected server |

---

## Settings

Click **Settings** at the bottom left. It opens as a panel in the middle of
the window with four tabs:

- **Appearance** — dark, light or follow the system; accent colour; how
  roomy the list is; language.
- **Behavior** — test the servers automatically when the app opens; start
  with Windows; minimize to the tray when you close the window.
- **Network** — put the old DNS back if the internet stops working after a
  change; use encrypted DNS (DoH); include IPv6; reset the network.
- **About** — the version, check for updates, open the log file, the GitHub
  page, and import/export your list.

### A few things worth knowing

- **Start with Windows** uses a scheduled task called *ZenDNS*, because the
  app needs administrator rights and a normal shortcut cannot grant them.
  Turning the option off removes the task again.
- **Encrypted DNS (DoH)** needs Windows 11. On Windows 10 the switch is
  turned off and explains why. You can check your system with
  `netsh dns show encryption`.
- **Reset network** clears the DNS cache and rebuilds the Winsock and
  TCP/IP settings. It fixes networking problems after a bad change, but
  Windows must be restarted afterwards.
- **Restore DNS if the internet stops working** is a safety net. A few
  seconds after you apply a server, ZenDNS checks that the internet still
  works. If it does not, the previous settings are put back automatically.

---

## Where your settings live

Everything is kept in a plain text file:

```
%APPDATA%\ZenDNS\zendns.json
```

Your custom servers, your favorites and your settings are all in there. The
**Open log** button in Settings opens the activity log from the same folder.

If the file ever becomes unreadable, ZenDNS keeps a backup copy next to it
and falls back to that automatically.

---

## Building it yourself

You only need this if you want to change the app or make your own build.

### What you need

- [Node.js](https://nodejs.org) (the LTS version)
- Windows 10 or 11

### Make the files

1. Open a terminal in the project folder.
2. Run `npm install` once. This downloads what the build needs.
3. Run `npm run build`.

You will find the results in the `dist` folder:

| File | What it is |
|---|---|
| `ZenDNS-Setup-1.5.0.exe` | The installer. Starts fast every time. Recommended. |
| `ZenDNS-Portable-1.5.0.exe` | The portable version. No install, slower to start. |
| `checksums.txt` | SHA-256 checksums for both files above. |

### Other useful commands

| Command | What it does |
|---|---|
| `npm start` | Run the app straight from the source folder |
| `npm test` | Run the automatic checks |
| `npm run icons` | Draw the app icon and the `.ico` file |
| `npm run bitmaps` | Draw the installer artwork |
| `npm run checksums` | Write the SHA-256 checksums |

### Signing the installer

Unsigned installers make Windows show a blue warning screen. Two good ways to
avoid it:

**SignPath** (free for open-source projects)

1. Create an account at [signpath.io](https://about.signpath.io) and apply
   for free signing for your GitHub repository.
2. Install the SignPath app in the GitHub organisation and add a workflow
   file such as `.github/workflows/build.yml`:

   ```yaml
   name: Build
   on:
     push:
       tags: ['v*']
   jobs:
     build:
       runs-on: windows-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with: { node-version: 20 }
         - run: npm ci
         - run: npm run build
         - uses: signpath/signpath-action@v1
           with:
             organization-id: ${{ secrets.SIGNPATH_ORG_ID }}
             project-id: ${{ secrets.SIGNPATH_PROJECT_ID }}
             signing-policy: release-signing
             artifact-configuration: SHA256
             wait-for-artifact: false
   ```

3. Add the three secrets (`SIGNPATH_ORG_ID`, `SIGNPATH_PROJECT_ID`,
   `SIGNPATH_CERTIFICATE` or the API token) under
   **Settings → Secrets → Actions**.

**Azure Trusted Signing**

1. Buy a Trusted Signing account in Azure and set up a signing identity.
2. Create a code-signing certificate that your identity is allowed to use.
3. In the build workflow, sign the two `.exe` files with the
   `azure/trusted-signing-action`:

   ```yaml
   - uses: azure/trusted-signing-action@v0.5.1
     with:
       endpoint: ${{ env.AZURE_ENDPOINT }}
       trusted-signing-account-name: ${{ env.AZURE_ACCOUNT }}
       certificate-profile-name: ${{ env.AZURE_PROFILE }}
       files-folder: dist
       files-folder-filter: '*.exe'
       output-folder: signed
   ```

4. Upload the files from `signed` as the release assets.

Either way, publish the `checksums.txt` file alongside the installers so
people can verify the download.

---

## The server list

ZenDNS ships with the well-known public DNS servers, grouped by kind. Each
entry shows both its IPv4 and, where the provider publishes one, its IPv6
address.

Services that no longer exist have been removed — for example the old
Oracle Dyn free resolver and Freenom World, which have both been shut down.

---

## Licence

MIT.
