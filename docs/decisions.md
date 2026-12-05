# Decisions

Architectural, product-scope, and convention decisions that future goals on this repository should respect unless explicitly changed by the user.

## Scope & Delivery
- Deliver Act I (The Merryweather / The Hold, Fort Joy, Hollow Marshes, Braccus Rex’s Vault/Maze/Armory, Seeker’s Camp, and Lady Vengeance Act I→II) completely first as a full interactive prototype before expanding Acts II–IV. Why: User approved validating UX, spoiler tiers, and depth on Act I first. (2026-12-05, act1-grimoire, ef930e0)
- Data depth includes core categories (Main/Side/Origin Quests, Unique Items & DE Four Relics of Rivellon / Tyrant’s Set, Steam Achievements) plus Quest/Crafted Skills, Utility & Permanent-Boost Collectables, Notable Pet Pal / Secret Dig Spots / Chests, and a per-profile Gift Bag toggle with an achievement-disabling warning. Why: User explicitly requested all four optional categories. (2026-12-05, act1-grimoire, ef930e0)

## Architecture & Hosting
- Build as a React + Vite + TypeScript static web app with versioned `localStorage` persistence, JSON save profile export/import, and GitHub Pages deployment (`base: './'` + `.github/workflows/deploy.yml`). Why: User approved React + Vite + TypeScript and GitHub Pages hosting. (2026-12-05, act1-grimoire, 46d5fa9)

## UX & Visual Direction
- Use the Rivellon Grimoire aesthetic (dark obsidian parchment, antique gold accents, 3-stage spoiler shield Blind → Hint → Full Walkthrough, and Point-of-No-Return checklists). Why: User approved the Rivellon Grimoire visual direction and spoiler-safe progressive reveal flow. (2026-12-05, act1-grimoire, c96b38d)
