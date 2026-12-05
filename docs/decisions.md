# Decisions

Architectural, product-scope, and convention decisions that future goals on this repository should respect unless explicitly changed by the user.

## Scope & Delivery
- Deliver all four Acts (Act I Fort Joy, Act II Reaper’s Coast, Act III Nameless Isle, Act IV Arx & Epilogue) and all 97 official DOS2:DE Steam achievements in a single unified multi-act Grimoire with per-Act Vite chunk splitting. Why: User approved the Act I prototype on GitHub Pages and requested full-game implementation. (2026-12-05, full-game-acts-2-3-4, 497d945) Replaces: Deliver Act I completely first as a full interactive prototype before expanding Acts II–IV (2026-12-05)
- Data depth includes core categories (Main/Side/Origin Quests, Unique Items & DE Four Relics of Rivellon / Tyrant’s Set, Steam Achievements) plus Quest/Crafted Skills, Utility & Permanent-Boost Collectables, Notable Pet Pal / Secret Dig Spots / Chests, and a per-profile Gift Bag toggle with an achievement-disabling warning. Why: User explicitly requested all four optional categories. (2026-12-05, act1-grimoire, ef930e0)

## Architecture & Hosting
- Build as a React + Vite + TypeScript static web app with versioned `localStorage` persistence, JSON save profile export/import, and GitHub Pages deployment (`base: './'` + `.github/workflows/deploy.yml`). Why: User approved React + Vite + TypeScript and GitHub Pages hosting. (2026-12-05, act1-grimoire, 46d5fa9)

## UX & Visual Direction
- Use the Rivellon Grimoire aesthetic (dark obsidian parchment, antique gold accents, 3-stage spoiler shield Blind → Hint → Full Walkthrough, and Point-of-No-Return checklists). Why: User approved the Rivellon Grimoire visual direction and spoiler-safe progressive reveal flow. (2026-12-05, act1-grimoire, c96b38d)
