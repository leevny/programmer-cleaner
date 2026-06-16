# Programmer Cleaner

<p align="center">
  <a href="README.md">English</a> | <a href="README_zh.md">中文</a>
</p>

一款专为开发者设计的磁盘清理工具，快速扫描并清理 `node_modules` 和 Java 构建产物。

## 功能

- **全盘扫描** — 一键扫描 D 盘，自动发现垃圾文件
- **指定目录** — 支持选择任意目录进行扫描
- **智能识别** — 自动识别 `node_modules`（排除嵌套）和含 `.jar` 的 `build`/`target` 目录
- **实时进度** — 扫描过程中显示进度条、发现项数和总大小
- **安全删除** — 支持删除到回收站或永久删除，带二次确认
- **停止扫描** — 扫描过程中可随时中断

## 技术栈

- **前端**: React + TypeScript + Tailwind CSS + Vite
- **后端**: Rust + Tauri 2.x

## 开发

```bash
npm install
npm run tauri dev
```

## 构建

```bash
npm run tauri build
```

构建产物位于 `src-tauri/target/release/bundle/`：

- `nsis/Programmer Cleaner_0.1.0_x64-setup.exe` — NSIS 安装包
- `msi/Programmer Cleaner_0.1.0_x64_en-US.msi` — MSI 安装包

## 许可证

MIT
