# Programmer Cleaner

<p align="center">
  <a href="README.md">English</a> | <a href="README_zh.md">中文</a>
</p>

A disk cleanup tool designed for developers. Quickly scans and removes `node_modules` and Java build artifacts.

## Features

- **Full Scan** — One-click scan of the D: drive to discover garbage files
- **Custom Path** — Select any directory to scan
- **Smart Detection** — Auto-detects `node_modules` (excludes nested ones) and `build`/`target` directories containing `.jar` files
- **Real-time Progress** — Shows progress bar, item count, and total size during scanning
- **Safe Deletion** — Delete to trash or permanently, with confirmation dialogs
- **Stop Scanning** — Interrupt the scan at any time

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Backend**: Rust + Tauri 2.x

## Development

```bash
npm install
npm run tauri dev
```

## Build

```bash
npm run tauri build
```

Output located at `src-tauri/target/release/bundle/`:

- `nsis/Programmer Cleaner_0.1.0_x64-setup.exe`
- `msi/Programmer Cleaner_0.1.0_x64_en-US.msi`

## License

MIT
