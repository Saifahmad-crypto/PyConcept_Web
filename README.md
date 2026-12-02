<div align="center">

# PyVerse — Think. Code. Experiment.

**An Interactive Visual Python Learning Universe for Engineering Students & Beginners.**  
*Originally created for the PyConcept Challenge and scaled into a full-stack, zero-setup Python learning platform.*

[![Live on Vercel](https://img.shields.io/badge/Live_App-Vercel-E10906?style=for-the-badge&logo=vercel)](https://pyversesaif.vercel.app/)
[![GitHub Pages Mirror](https://img.shields.io/badge/Mirror-GitHub_Pages-100303?style=for-the-badge&logo=github)](https://saifahmad-crypto.github.io/PyConcept_Web/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

<br />

<img src="public/og-image.png" alt="PyVerse — Think. Code. Experiment." width="880" />

</div>

---

## Live App

- **Primary (Vercel):** **[https://pyversesaif.vercel.app/](https://pyversesaif.vercel.app/)**
- **Mirror (GitHub Pages):** **[https://saifahmad-crypto.github.io/PyConcept_Web/](https://saifahmad-crypto.github.io/PyConcept_Web/)**

Runs 100% in your browser (desktop & mobile) with zero Python installation required and offline PWA support.

---

## Key Features

### Learning & Interactive Labs
- **2D & 3D Hardware Simulators:** Watch Python code drive real-world systems in real time — Traffic Signal, Smart AC, ATM Decision, Multi-Floor Elevator, Cash Counter, Parking Scanner, FizzBuzz, Grade Calculator, and more — powered by Three.js & React Three Fiber.
- **In-Browser Python Studio:** Dual runtime (Instant AST Engine + real Pyodide WebAssembly Python), interactive `input()` terminal prompts, smart Python auto-indent, and a **Step-by-Step Dry Run Variable Tracer**.
- **21 Structured Lessons & Visual Labs:** Interactive memory explorer, live SVG flowchart builder, and bilingual **EN / हिंग्लिश** toggle.

### Practice, AI & Smart Revision
- **Adaptive AI Python Tutor:** Secured Gemini API behind a custom Cloudflare Worker proxy (`workers/tutor-proxy`) with progressive hints and **1-click "Ask AI Tutor Why This Failed"** debugging inside Coding Challenges.
- **150+ Verified Quizzes:** B.Tech semester & GATE-style MCQs across Basics, Conditionals, and Loops with diagnostic **"Why was my option wrong?"** feedback, 30s Timed Mode, and Mixed Sprints.
- **Fix My Weak Spots:** Automatically queues missed quiz questions into a targeted repair deck until mastered.
- **60+ Coding Challenges & 30+ Bug Hunts:** Verified against automated test cases alongside Mini-Games and multi-room **Python Escape Vaults**.

### Engagement, Cloud Sync & Admin
- **30-Second Skill Check & Next Step Guide:** Smart onboarding placement + dynamic "Your Next Step" recommendation card.
- **Cloud Progress Sync & Public Profiles:** Zero-login cross-device sync via Cloudflare KV (`PV-XXXX-XXXX` sync codes) and shareable **Verified Public Learner Profile** links (`?profile=...`).
- **Live Weekly XP Leaderboard & Scorecards:** Global weekly rankings, Level-Up celebration modals, Web Audio sound effects, and downloadable **1200×675 Verified Scorecard PNGs** with 1-click WhatsApp, 𝕏, and LinkedIn sharing.
- **Server-Verified Admin Portal (`#/admin`):** HMAC-SHA256 protected dashboard for moderating the Weekly Leaderboard, managing Cloud Sync backups, monitoring AI/KV health, and publishing live site announcement banners.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **3D & Motion:** Three.js, `@react-three/fiber`, `@react-three/drei`, Motion (`motion/react`), Lucide Icons
- **Python Runtimes:** Custom AST/Trace Engine + Pyodide (WebAssembly Python)
- **Backend & Storage:** Cloudflare Workers + Cloudflare KV (`PYVERSE_DATA`) + Gemini API (`gemini-3.8-flash`)
- **Hosting, PWA & Analytics:** Vercel, GitHub Pages, `vite-plugin-pwa`, Vercel Speed Insights, GoatCounter

---

## Local Setup & Verification

**Prerequisites:** Node.js (v20+)

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Start development server
npm run dev

# 3. TypeScript check
npm run lint

# 4. Verify all 60 challenges, 60 quizzes & 30 bug hunts
npm run verify:content

# 5. Build for production
npm run build

# 6. Run automated smoke tests (Python engine, curriculum, dist assets & live Worker)
npm run test:smoke
```

---

## Cloudflare Worker Backend (`workers/tutor-proxy`)

All sensitive keys and admin credentials live exclusively in Cloudflare Worker Secrets (never in client code):

```bash
cd workers/tutor-proxy
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put ADMIN_PASSCODE
npx wrangler secret put ADMIN_TOKEN_SECRET
npx wrangler deploy
```

Set `VITE_TUTOR_PROXY_URL` in `.env.local` if using a custom Worker URL.

---

## License & Creator

- **License:** [MIT License](LICENSE)
- **Created by:** **Saif Ahmad** — [GitHub](https://github.com/saifahmad-crypto) · [LinkedIn](https://www.linkedin.com/in/saif-ahmad-tech) · [X (@Saif4hmad)](https://x.com/Saif4hmad)
