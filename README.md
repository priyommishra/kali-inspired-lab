# KAI Cyber Quest

A safety-first, Duolingo-inspired cybersecurity learning game with a simulated Linux terminal, a defensive boss battle, mini-game arcade, and multilingual coding lessons.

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

## Features

- Five beginner Linux and cyber-safety missions, a daily streak, XP, and five-heart HUD.
- Browser-only virtual file system with `ls`, `ls -la`, `cd`, `pwd`, `cat`, `grep`, and `clear`.
- Four-stage ShadowByte defensive simulation, timer, integrity bar, confetti, and Cyber Defender badge.
- **Cyber Arcade:** local password-strength estimator, fictional phishing email quiz with bonus XP, Caesar/Base64 learning puzzles, and XP-unlocked Kali Blue, Matrix Green, and Synthwave themes.
- **RoboSensei Academy:** animated SVG robot teacher, English/Hindi/Hinglish/Spanish lesson text, localized browser speech synthesis/recognition where supported, three coding and cyber-safety lessons, quick challenges, and turn-based chat. Text and microphone inputs stay disabled while the robot teaches and unlock only after the question is asked.

## Privacy and safety

All game state stays in browser local storage. The password arena only estimates strength in the page; it never submits, stores, or transmits the entered password. Sample phishing and cipher activities use fictional data. The robot voice features use browser Web Speech APIs and require browser permission/support; recognition behavior and available voices vary by browser. No shell is started, no real files are touched, and no network security actions are performed. This app is not affiliated with Kali Linux or Offensive Security.
