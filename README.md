# LifeOS Desktop

A local-first, zero-rigidity personal execution cockpit built with **Tauri v2**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

## Features

- **Zero-Rigidity Architecture**: Every color, theme skin, timer preset, tracker, task category, schedule, XP/credit value, day-rollover hour, consistency threshold, and shop reward is fully editable, addable, and deletable.
- **Local-First Persistence (`std::fs`)**: Saves atomically to `lifeos-data.json` inside your Windows AppData directory with automatic daily rolling backups (up to 30 snapshots), manual snapshot creation, and JSON Export / Import / Blank Canvas reset.
- **Personal Color System**: 3 built-in switchable theme skins (*Warm Midnight Ocean*, *Deep Forest & Brass*, *Warm Studio Paper*) plus live HEX overrides for every CSS token.
- **5 Clean Views**:
  - **Today Cockpit**: 2-column execution board with `+ Cat` quick manager, recurring M–S schedules, collapsible Completed drawer, Morning Pulse (Sleep + Energy), Quiet Brain Dump, Living Focus HUD (+ Open Flow Sanctuary with Aurora Mesh / Starfield / Skill Glow & Web Audio ambient noise), Pinned Bento Trackers (Vertical Bar, Unit Matrix, Counter, 100D Lattice), and the dedicated forgiving Cold Turkey module (+ Urge Shield).
  - **Consistency & Analytics**: 52-week × 7-day heatmap (5 auto-generated shades from any user-chosen HEX), 100-Day lattice, Month Calendar, adjustable threshold slider, Day Inspector drawer (with focus session delete), and 7-day Weekly Recap card.
  - **Backlog Vault (Boss Fights)**: Multi-step finite projects with unit block progress grids, milestone XP/CR rewards, and 1-click "Pull to Today".
  - **Reward Shop & Badges**: Custom real-life reward store, redemption ledger with refund support, evolving rank pill (`E` → `S`), and unlockable milestone badges.
  - **Settings**: Theme HEX overrides, Game Mode toggle, configurable Day Rollover hour (default `4:00 AM` or `12:00 AM`), desktop notifications, rolling backups, and Blank Canvas reset.
- **Keyboard-First**: `Ctrl+K` Raycast/Linear-style command palette and instant optimistic UI updates.
- **Night Wrap-up**: 3-step evening check-in (Screen Time → Cold Turkey → Daily Summary & Credits).

## Commands

```bash
# Install dependencies
npm install

# Run frontend TypeScript check + Vite production build
npm run build

# Run native Tauri v2 desktop app in dev mode
npm run tauri dev

# Build native Windows installer / executable
npm run tauri build
```
