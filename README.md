<div align="center">

<img src="assets/logo.png" alt="ZenDNS logo" width="128" height="128">

# ZenDNS

**Switch your DNS in one click.**

A fast, modern and beautiful DNS changer for Windows.

[![Version](https://img.shields.io/badge/version-1.5.0-8B5CF6?style=for-the-badge)](https://github.com/OXlNO/ZenDNS/releases)
[![Platform](https://img.shields.io/badge/Windows-10%20%7C%2011-8B5CF6?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/OXlNO/ZenDNS/releases)
[![License](https://img.shields.io/badge/license-MIT-8B5CF6?style=for-the-badge)](#-license)

[**Website**](https://zendns.ir) · [**Download**](https://github.com/OXlNO/ZenDNS/releases) · [**فارسی**](README.fa.md)

</div>

<br>

<!-- Add a screenshot of the app here, for example:
<p align="center"><img src="assets/screenshot.png" alt="ZenDNS screenshot" width="820"></p>
-->

## ✨ What is ZenDNS?

ZenDNS is a small Windows app that lets you change the DNS server your computer uses. It helps when a server is slow, when you want encrypted (DoH) lookups, or when you want to block ads and trackers with DNS alone.

Pick a provider, press **Apply**, done. If something goes wrong, ZenDNS puts your old settings back for you.

🌐 Learn more at **[zendns.ir](https://zendns.ir)**

## 🚀 Features

| | |
|---|---|
| ⚡ **One-click switching** | Choose from well-known public DNS servers, grouped into Global, Privacy, Regional and Gaming. |
| 🏁 **Speed test** | Measures every server in small batches, sorts the list by speed, and lets you apply the fastest one. |
| 🔒 **Encrypted DNS (DoH)** | Servers with a lock icon support encrypted DNS. Requires Windows 11. |
| 🛟 **Automatic safety net** | If the internet stops working after a change, ZenDNS restores your previous DNS. |
| 🕵️ **Leak test** | See which servers are really answering on your PC. |
| 🔌 **All adapters at once** | Apply DNS to every active network adapter. The status shows **Mixed** if they don't match. |
| ➕ **Your own servers** | Add custom servers: up to four IPv4 or IPv6 addresses plus an optional DoH address. |
| ⭐ **Favorites and search** | Pin the servers you use most and find any server instantly. |
| 🎨 **Beautiful and customizable** | Dark, light or system theme, accent colour, list density and reduced motion. |
| 🌍 **English and Persian** | Full interface in both languages, including right-to-left layout. |
| 📦 **Import and export** | Back up your servers and favorites, or move them to another PC. |
| 🧰 **Network tools** | Flush the DNS cache or reset Winsock and TCP/IP in one click. |

## 📥 Installation

1. Open the [**Releases**](https://github.com/OXlNO/ZenDNS/releases) page.
2. Download **`ZenDNS-Setup-1.5.0.exe`** (recommended).
3. Run it and accept the administrator prompt.
4. Open ZenDNS from the Start menu or the desktop shortcut.

> **Why does ZenDNS need administrator rights?**
> Changing DNS is a system-wide setting that only an administrator can change.

A **portable** version, `ZenDNS-Portable-1.5.0.exe`, is also available. It needs no installation, but opens more slowly because Windows unpacks it on every launch.

<details>
<summary><b>🔐 Verify your download</b></summary>

<br>

Every release includes a `checksums.txt` file. Open PowerShell in your download folder and run:

```powershell
Get-FileHash .\ZenDNS-Setup-1.5.0.exe -Algorithm SHA256
```

Then compare the result with the value in `checksums.txt`.

</details>

> **Note:** the installer is not code-signed yet, so Windows SmartScreen may show a blue warning. Click **More info → Run anyway**.

## 🧭 Using ZenDNS

The **status circle** on the left shows what your computer is using right now.

| You see | It means |
|---|---|
| **Automatic DNS** | Your router provides the DNS. This is the normal default. |
| A provider name, such as *Cloudflare* | You picked that provider and it is active. |
| **Mixed** | Your adapters don't all use the same DNS. |
| **Provided by your router** | Automatic mode, but Windows did not report a usable address. |

### Keyboard shortcuts

| Key | Action |
|---|---|
| `Ctrl` + `F` | Search the list |
| `Ctrl` + `T` | Test all servers |
| `Enter` | Apply the selected server |

### Good to know

- **Start with Windows** uses a scheduled task named *ZenDNS*, because the app needs administrator rights. Turning the option off removes the task.
- **Reset network** clears the DNS cache and rebuilds Winsock and TCP/IP. Restart Windows afterwards.
- Your settings, servers and favorites are stored in `%APPDATA%\ZenDNS\zendns.json`. ZenDNS keeps a backup copy and restores it automatically if the file is damaged.
- If a VPN or proxy answers DNS on your PC, ZenDNS warns you that speed-test results are not real.

## 🛠️ Build it yourself

You need [Node.js](https://nodejs.org) (LTS) and Windows 10 or 11.

```bash
npm install     # once
npm start       # run the app from the source folder
npm run build   # create the installer and the portable file in dist/
```

| Command | What it does |
|---|---|
| `npm test` | Run the automatic checks |
| `npm run icons` | Draw the app icon |
| `npm run bitmaps` | Draw the installer artwork |
| `npm run checksums` | Write the SHA-256 checksums |

## 📄 License

Released under the **MIT License**.

<br>

<div align="center">

Made with 💜 · **[zendns.ir](https://zendns.ir)**

</div>
