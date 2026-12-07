# KAI Inspired Lab

A Kali-inspired, safety-first security learning dashboard. This project is a **learning UI and simulated environment**, not Kali Linux. Its terminal uses a small allowlist of educational responses and never starts a system shell, makes network probes, or modifies files.

## Run the web app

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run web
```

Open the local address printed by Vite (usually http://localhost:5173).

## Run the Electron desktop wrapper

```bash
npm install
npm run desktop
```

The desktop app loads the local UI with Electron's renderer sandbox enabled, context isolation on, and Node integration disabled.

## Run with Docker

```bash
docker compose up --build
```

Open http://localhost:8080. To stop the service, run `docker compose down`.

## Features

- Responsive, dark security-workspace dashboard
- Safe simulated terminal (`help`, `whoami`, `pwd`, `ls`, `date`, and sample `cat` notes)
- Learning labs and ethical practice reference
- Web, Electron, and Docker deployment paths

## Safety

This application is designed for education. The terminal does not execute arbitrary commands. Only practice on systems you own or have explicit permission to assess. This app is not affiliated with or endorsed by Kali Linux or Offensive Security.
