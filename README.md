# ZenDNS

<p align="center">
  <img src="assets/logo.png" alt="ZenDNS Logo" width="150">
</p>

<p align="center">
  Safer DNS switching. Encrypted DNS. Gaming-focused servers. All in one place.
</p>

<p align="center">
  <a href="https://github.com/OXlNO/ZenDNS/releases/latest">Download Latest Release</a>
  ·
  <a href="https://github.com/OXlNO/ZenDNS/issues">Report a Bug</a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.fa.md">فارسی</a>
</p>

---

## Overview

**ZenDNS** is a modern DNS management application for Windows, designed to make changing, testing, and managing DNS servers simple and convenient.

Whether you're looking for better browsing performance, privacy-focused DNS providers, encrypted DNS, or servers suitable for online gaming, ZenDNS brings everything together in one clean desktop application.

With automatic DNS rollback, a built-in speed and stability test, system tray integration, and 45 built-in DNS providers, ZenDNS gives you more control over your network configuration.

## Screenshots

<p align="center">
  <img src="screenshots/main.png" alt="ZenDNS Main Interface" width="850">
</p>

*More screenshots coming soon.*

---

## Features

### 🛡️ Safer DNS Management
- **Automatic DNS Rollback:** ZenDNS checks whether DNS resolution still works after a change and can restore your previous DNS configuration if necessary.
- **Connection Awareness:** If the entire internet connection is unavailable, ZenDNS avoids treating it as a DNS-specific failure.
- **Administrator Permissions:** Uses the permissions required to manage Windows network settings.

### 🔒 Encrypted DNS (DoH)
- Supports DNS over HTTPS (DoH) for compatible providers.
- Identifies supported providers with a lock icon.
- Can be enabled or disabled in Settings.
- Requires Windows 11.

### 🎮 Gaming DNS
- Dedicated Gaming tab.
- DNS providers ranked using stability measurements.
- Considers latency, jitter, and packet loss.
- Helps compare DNS providers for gaming-related use cases.

*Note: DNS performance varies depending on your location, ISP, network conditions, and the game server. Changing DNS does not necessarily reduce in-game ping.*

### 🌐 Built-in DNS Providers
- 45 built-in DNS providers.
- Global, privacy-focused, gaming, and Iranian DNS options.
- Provider-specific icons.
- Search providers by name or IP address.
- Add and edit custom DNS entries.

### ⭐ Favorites
- Save frequently used DNS providers.
- Keep favorite providers at the top of the list.
- Switch between favorites directly from the system tray.

### 📊 DNS Speed & Stability Testing
- Six DNS lookups per server.
- Median latency measurement.
- Jitter measurement.
- Packet loss measurement.
- Results designed to provide a more useful comparison than a single speed test.

### 🖥️ System Tray
- Minimize ZenDNS to the system tray.
- Quickly switch between favorite DNS providers.
- Restore automatic DNS settings.
- Flush the DNS cache.
- Quit the application.
- Receive system notifications.

### ⚡ Start with Windows
- Optional automatic startup.
- Can start hidden in the system tray.
- Uses a scheduled task to request the permissions needed for DNS management.

### 🎨 Modern Interface
- Clean, modern Windows interface.
- Custom window design with rounded controls.
- 10 accent color options.
- New ZenDNS branding and application icon.
- GitHub link and application version in Settings.

---

## 📥 Download

Get the latest version from the official GitHub Releases page.

<p align="center">
  <a href="https://github.com/OXlNO/ZenDNS/releases/latest">
    <strong>Download ZenDNS v1.4.2</strong>
  </a>
</p>

### Available Editions

| Edition | Description |
|---|---|
| **Installer** | Guided installation with custom folder selection and shortcuts. |
| **Portable** | Runs without a traditional installation. |

**Installer:** `ZenDNS-Setup-1.4.2.exe`

**Portable:** `ZenDNS-Portable-1.4.2.exe`

### Which Edition Should You Choose?

- **Installer:** Recommended for everyday use. Provides Start Menu and Desktop shortcuts and supports clean uninstallation.
- **Portable:** Useful when you prefer not to install the application. Note that it unpacks the application on each launch, so startup may take longer.

---

## ⚙️ System Requirements

| Requirement | Details |
|---|---|
| Operating System | Windows 10 / Windows 11 |
| Permissions | Administrator privileges for DNS changes |
| Encrypted DNS | Windows 11 |
| Internet | Required for online DNS testing and provider connectivity |

---

## 🚀 Installation & Usage

### Installer Edition

1. Visit the [Latest Release](https://github.com/OXlNO/ZenDNS/releases/latest) page.
2. Download `ZenDNS-Setup-1.4.2.exe`.
3. Run the installer.
4. Choose your preferred installation directory.
5. Complete the setup wizard.
6. Launch ZenDNS.

### Portable Edition

1. Visit the [Latest Release](https://github.com/OXlNO/ZenDNS/releases/latest) page.
2. Download `ZenDNS-Portable-1.4.2.exe`.
3. Run the downloaded executable.
4. Allow administrator permissions when required.
5. Start managing your DNS settings.

---

## 🔄 Automatic DNS Rollback

One of ZenDNS's key features is its automatic DNS recovery mechanism.

After applying a DNS configuration, ZenDNS checks whether name resolution is still working.

- If DNS resolution fails while the internet connection is otherwise reachable, ZenDNS can restore the previous DNS settings.
- If the entire network connection is unavailable, ZenDNS leaves the DNS configuration unchanged.
- Automatic rollback can be disabled in Settings.

This feature is designed to help prevent problematic DNS changes from leaving your system with an unusable DNS configuration.

---

## 🔐 Data & Settings

ZenDNS stores its application settings locally.

Configuration file:

`%APPDATA%\ZenDNS\zendns.json`

This includes:
- Application settings
- Favorite DNS providers
- Custom DNS entries

Your saved configuration is preserved when updating ZenDNS.

---

## ⚠️ Important Notes

- ZenDNS requires administrator privileges to modify DNS settings.
- DNS providers starting with `10.202.` (including 403.online and Radar Game) are only accessible inside Iran.
- These region-restricted providers may show **No reply** in speed tests outside Iran.
- DNS performance depends on your network, ISP, geographical location, and provider availability.
- The portable edition may take longer to launch because it unpacks the application on every run.
- Encrypted DNS is available on supported providers and requires Windows 11.

---

## 🗺️ Roadmap

Ideas for future development:

- More DNS providers and regional options.
- Further improvements to DNS testing.
- Additional customization options.
- More performance and usability improvements.

---

## 🐛 Bug Reports & Feedback

Found a bug, experienced an issue, or have an idea for a new feature?

Your feedback is welcome!

- [Report a Bug](https://github.com/OXlNO/ZenDNS/issues)
- [Request a Feature](https://github.com/OXlNO/ZenDNS/issues)
- [View Releases](https://github.com/OXlNO/ZenDNS/releases)

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

If you'd like to contribute:

1. Fork this repository.
2. Create a new branch.
3. Make your changes.
4. Submit a Pull Request.

---

## 📄 License

Please refer to the repository's license information for the applicable terms of use.

---

<p align="center">
  <strong>ZenDNS</strong>
  <br>
  <em>Take control of your DNS.</em>
</p>
