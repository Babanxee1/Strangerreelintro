# Intro Reel

A 15-second animated motion reel that introduces you to technical communicators, with a live synthesized soundtrack and a USDC tip card on Arc Testnet.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- React, TypeScript, Vite, Tailwind CSS
- Framer Motion for the timeline-driven animation
- Web Audio API for the soundtrack (no audio files)
- wagmi, viem and ConnectKit for wallet and USDC transfers

## Development

Prerequisites: [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Other scripts: `bun run build`, `bun run check` (lint and typecheck).

### Make it yours

Edit `src/profile.ts` to change your name, role, skills, stats, code snippet and closing line. Upload your photo on the page; it appears in the "Me" scene and is saved only in your browser.

### Download the reel

The "Download reel as video" button renders the 15-second reel, with your picture and the music, and offers it as an MP4 (or WebM in browsers without MP4 recording). Keep the tab open and visible while it renders.

After rendering, "Save to my computer" opens a Save dialog (or starts a download). Browsers often block downloads inside embedded previews; while editing in Arc Studio, a copy is also written to `public/exports/` so you can download it from the file tree. Deploying the app and opening it in its own tab always allows a normal download.

### Environment variables

- `VITE_TIP_RECIPIENT`: the wallet address that receives tips. Restart the dev server after changing it. If unset, the tip card lets you preview the flow by tipping your own connected wallet.
