# KAI Cyber Quest

A safety-first, Duolingo-inspired cybersecurity learning game. The terminal is a virtual file system with an explicit command allowlist; it never starts a shell, accesses real files, scans networks, or executes arbitrary commands.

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

## Run with Docker

```bash
docker compose up --build
```

Open http://localhost:8080.

## Game features

- A HUD with daily streak, locally saved XP, and five hearts.
- Five bite-sized Linux and cyber-safety missions on a visual unlock-as-you-go path.
- Friendly mascot Byte with contextual hints, including from the terminal.
- Virtual file system supporting `ls`, `ls -la`, `cd`, `pwd`, `cat`, `grep`, and `clear` (plus `help`).
- DEFEND THE SYSTEM boss battle against fictional ShadowByte: a countdown and integrity bar, followed by four simulated defense tasks—search a sample log with `grep`, block the reserved training IP using `firewall block`, quarantine a fictional file, and enable simulated 2FA.
- Victory confetti, +100 XP, and a Cyber Defender badge on successful completion.

## Safety

The file system and boss battle are simulated entirely in the browser. The battle does not contact networks, block real IPs, quarantine real files, or alter account settings. Unsupported commands are never executed. Testing real systems requires explicit authorization and a clearly agreed scope. This app is not affiliated with Kali Linux or Offensive Security.
