# Rivellon Completionist Grimoire — DOS2: Definitive Edition

An interactive, spoiler-safe completionist quest book and reference guide for **Divinity: Original Sin 2 — Definitive Edition**.

## Features
- **3-Stage Spoiler Shield:** Spoiler-free card with safety tags → Click to reveal Hint → Click to reveal Full Walkthrough & coordinates.
- **Party-Aware Save Profiles:** Track multiple playthroughs with Origin/companion rosters, difficulty, Gift Bag warnings, personal notes, and JSON Export/Import.
- **Point-of-No-Return (PONR) Checklists:** Never leave an Act without checking off missable quests, unique items, Relics of Rivellon pieces, and Steam achievements.
- **Cross-Linked Reference Graph:** Quests, Unique Items, Relics Sets, Crafted/Quest Skills, Collectables, Pet Pal/Hidden Secrets, and Steam Achievements all linked together.

## Local save sync
Select **Sync Save**, choose a DOS2:DE `.lsv` file and review the proposed changes to your active profile. The reader runs on your device and leaves the game file and Steam achievements untouched. Use **Profiles → Export JSON** before applying.

See [Local saves](docs/local-saves.md) for supported formats, evidence limits, undo and storage recovery, and an optional offline check for a save you supply. Compatibility tests use generated files only.

## Tactician Guide
A second page alongside the Grimoire: a Tactician-difficulty walkthrough for all four acts (with per-step progress saved in your active profile) plus recommended builds and party compositions. It follows the same global Spoiler Shield, and its Grimoire cross-links jump straight to the matching entry.

Pages use hash routes, so they are bookmarkable, work with back/forward, and need no server rewrites on GitHub Pages:

| Route | Page |
|-------|------|
| `#/` (or no hash) | Completionist Grimoire |
| `#/tactician` | Tactician Guide — walkthrough |
| `#/tactician/builds` | Tactician Guide — builds & party comps |

The guide's components and data load lazily in their own chunks (`TacticianView-*.js`, `data-tactician-*.js`), so the Grimoire's initial load doesn't include them.

## Development
```bash
npm install
npm run dev
```

## Build & Deploy (GitHub Pages)
```bash
npm run build
npm run check:bundle
```
Push to `main` with GitHub Pages set to **GitHub Actions** to deploy automatically via `.github/workflows/deploy.yml`.
