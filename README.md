# LifeOS

A calm, local-first Windows desktop app I built to keep track of my day, focus sessions, discipline streaks, and long-term backlogs without feeling like a cluttered spreadsheet.

Built with **Tauri v2**, **React**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**. Everything lives in a single JSON file on your own PC — no accounts, no cloud sync, no subscriptions.

---

## Download

Grab the latest Windows installer from the **[Releases page](https://github.com/YugShettyDev/lifeOS/releases/latest)** (`LifeOS_1.5.1_x64-setup.exe` or `.msi`).

Once you install it, **auto-updates are built in** — whenever a new release drops, LifeOS checks in the background and lets you install & restart straight inside the app without wiping your data.

> **Heads up on Windows SmartScreen / Smart App Control:**  
> I don't have a paid Windows Authenticode code-signing cert yet (the updater `.sig` key only verifies updates *inside* the app). Windows may warn or block unsigned installers if Smart App Control is set to On. You can always audit the code here and build it yourself with the steps below.

---

## What's Inside

- **Nothing is locked down:** Rename, recolor, add, or delete every category, tracker, focus timer preset, recurring schedule, backlog project, shop reward, custom milestone, rollover hour, and theme. If you don't want my starter setup, hit **Settings → Blank Canvas** and start clean.
- **Today:**
  - Minimal Apple/Notion-style header with a quiet **Hero Progress Ring**, live clock, optional header **Cover banner**, date switcher (`← Today →`), and **Night Wrap-up** button.
  - **Tasks:** Borderless list with circular spring checkboxes, category dots + `+ Cat` quick manager, `One-off` / `Daily` / custom `M–S` schedules, **Pull** from Backlog, and a collapsible Completed list.
  - **Morning Pulse & Brain Dump:** 1-click sleep (`5h–9h`) and energy (`1–5`) pills, plus a quick Enter-to-park scratchpad.
  - **Focus:** Custom timer presets + **Open Flow** count-up stopwatch, plus **`+ Log`** for crediting offline study blocks (notebook/library/phone-away).
  - **Focus Sanctuary & Floating Widget:** Full-screen calm timer with `Aurora`, `Starfield`, `Breath`, or blurred `Cover` mode, Web Audio brown noise/rain, and a 1-line *Park a thought* bar. Hit **`Float`** to shrink it into a compact **304×78 Always-On-Top pill** you can drag over VS Code or Chrome (plus live timer in your Windows taskbar title).
  - **Trackers:** 2-column widget grid supporting **Target (`≥`)** or **Limit (`≤`)** modes in 4 styles (*Vertical Bar, Unit Matrix, Counter, 100D Lattice*) with circular `−` / `+` steppers.
  - **Cold Turkey:** Explicit `Survived` / `Lost` buttons, a forgiving 28-day tile strip (*Lost* only marks that day without erasing past wins), two independent live color pickers, and a 60s **Urge Shield** breathing overlay.
- **Consistency:** GitHub-style **52-week heatmap**, **100-day lattice**, and **Month calendar** with 5 auto-generated intensity shades from any color you pick, an adjustable full-tile threshold slider (default `80%`), a 7-day **Weekly Recap**, and a click-any-tile **Day Inspector** (with delete button for accidental focus logs).
- **Backlog (Boss Fights):** Separate vault for big finite projects broken into unit blocks, with milestone XP/CR payouts and 1-click **To Today →** chunk pulling.
- **Shop & Artifact Vault:** Price your own real-life rewards, track redemptions (with refund/undo), and collect **28 built-in milestones** (up to 100-day streaks, 100h focus, 250 tasks) across *Common / Rare / Epic / Mythic* tiers — each with a custom SVG **Artifact Relic** you can equip on the sidebar and claimable CR/XP payouts. You can also make your own custom milestones. (And if gamification isn't your thing, flip **Game Mode OFF** in Settings.)
- **Themes & Full-Spectrum Color Studio:** Opens in **Porcelain Light**, 1 click from **Obsidian Dark** (plus *Warm Midnight Ocean*, *Deep Forest & Brass*, and *Warm Studio Paper*). Pop open the floating **Studio** drawer to drag across a real **2D Saturation × Brightness canvas + Hue bar** (`HEX` / `OKLCH` / `HSL` / `RGB`), generate a full balanced palette from **1 seed color** or a **cover photo**, switch font moods (*Clean / Serif / Mono*), flip card surfaces (*Solid / Frosted*), and **save unlimited named custom themes**.
- **Local-First Persistence:** Saves atomically via Rust `std::fs` to `%APPDATA%\com.lifeos.desktop\lifeos-data.json` with automatic daily rolling backups (last 30 kept), manual snapshots, JSON export/import, and a configurable **Day Rollover hour** (default `4:00 AM` so late-night study still counts for today).
- **Shortcuts:** `Ctrl K` Command Palette · `Ctrl \` Collapse Sidebar · `1–5` Switch Views · `N` New Task · `Space` Pause/Resume in Focus Sanctuary.

---

## Versions Shipped

- **`v1.5.1`** — Added the **Always-On-Top Floating Focus Widget** (`304×78` draggable borderless pill over VS Code/Chrome/PDFs with Play/Pause, Finish, and Expand back to full window) and a live countdown/count-up timer in the Windows taskbar title.
- **`v1.5.0`** — Visual craft pass: removed the rigid *Next Move* text line on Today and replaced it with a calm mini **Hero Progress Ring**, added subtle ambient accent glow + fine matte film grain, bundled 6 zero-KB curated covers with 1-click theme matching, added a **Font Mood** switcher (*Clean / Serif / Mono*), collapsible icon-rail sidebar (`Ctrl \`), and cursor-reactive specular sheen on unlocked Rare/Epic/Mythic artifacts.
- **`v1.4.0`** — Added optional Today header **cover images** (compressed locally via `<canvas>`) with offline **dominant-color palette extraction** + 1-click *Match Theme*, blurred *Cover* atmosphere in Focus Sanctuary, selective Apple frosted vibrancy (`Solid | Frosted` toggle), offline **`+ Log` focus session** logger, 1-line daily reflection in Night Wrap-up / Day Inspector, `1–5` / `N` / `Space` shortcuts, and removed leftover legacy layout files.
- **`v1.3.0`** — Expanded milestones from 7 to **28** across Discipline, Focus, Consistency, Execution, and Vault, added **16 geometric SVG Artifact Relics** with *Common / Rare / Epic / Mythic* rarity tiers, live progress bars, claimable CR/XP payouts (*Claim All* + sidebar badge dot), equip-relic sidebar showcase, and custom user milestones.
- **`v1.2.0`** — Full **Apple/Notion-inspired redesign**: replaced the packed top bar with a slim left sidebar, made *Porcelain Light* the default with 1-click *Obsidian Dark*, tucked Rank/CR into a minimal corner pill, and replaced the native OS color input with a custom **floating full-spectrum OKLCH/HSL/RGB/HEX Color Studio** + custom named theme saving.
- **`v1.1.0`** — Wired up **Tauri v2 signed auto-updates** (`tauri-plugin-updater` + `tauri-plugin-process`), background update check + floating update banner, **Settings → App Updates**, and automated GitHub Releases with `latest.json`.
- **`v1.0.0`** *(initial build)* — Core local-first Tauri v2 + React desktop app: Today cockpit, Focus HUD & Sanctuary, Pinned Trackers, Cold Turkey + Urge Shield, 52W heatmap / 100D / Month analytics, Day Inspector, Backlog Boss Fights, Reward Shop, Night Wrap-up, `Ctrl K` palette, and GitHub Actions Windows build workflow.

---

## Running Locally

```bash
# Install dependencies
npm install

# Preview UI in browser (uses localStorage fallback)
npm run dev

# Type-check & build frontend
npm run build

# Run native Tauri v2 desktop app (uses real AppData lifeos-data.json)
npm run tauri dev

# Build Windows executable & installers
npm run tauri build
```

Everything stays on your machine. If you fork it or tweak it for your own workflow, have fun with it.
