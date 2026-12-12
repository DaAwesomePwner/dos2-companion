# Local saves

## Preview and apply

1. Open **Profiles** and select the playthrough to update. Save any pending profile edits. Choose **Export JSON** under **JSON Backup & Transfer** to keep a copy of all profiles and tracked Steam achievements.
2. Choose **Sync Save** and drop one finished DOS2:DE `.lsv` file or select **Choose .lsv file**. The file stays on this device. Check the source, target profile, act and save time. The review lists entry titles and may reveal spoilers.
3. Read the reason for each change. **Confirmed completions** start checked. Uncheck anything you disagree with, including changes from Missed to Done. **Possible completions** and **Possible past misses** each need an explicit check. **Uncertain** entries stay unchanged.
4. Under **Optional profile settings**, compare the old and new values. Select current act, difficulty, party (including Lone Wolf) and Gift Bags separately. Only changed settings appear. **Review Tactician steps** offers unfinished steps whose linked entries are all done or selected for completion. Check only the steps you finished.
5. Choose **Apply selection**, or close the dialog to discard the preview. **Apply sync record only** still replaces the previous sync record. Every Apply stores the file name, sync time and available observations about save time, act, level, XP, party abilities and active quests. The browser saves profile data locally. Keep JSON exports private because they include notes and sync details.

The advisor uses the imported act for journal and level guidance. Your profile's current act stays as it was unless selected. Browsing a different act does not transfer the observations there. Manual skips, notes and achievement tracking survive sync. The game file and Steam account are never modified.

### Optional folder access

Where the browser offers **Link folder**, choose the game's `Savegames/Story` directory and grant read access. The scan checks that directory and up to two subdirectory levels. **Rescan folder** previews the most recently modified `.lsv`, which may belong to another playthrough. Check the path before applying. This is a manual scan. The browser tries to remember the folder handle in IndexedDB and may ask for permission again. Use **Unlink** to forget it. If folder access or persistence is unavailable, choose a single file.

## What the save can establish

- For character journals, the reader matches owners to current party members and ignores former members and blank placeholders. A quest can appear for just one member. Copies from different members count as one when flags, objective and parent agree and one history contains every observed state. Conflicting copies and repeats from the same member or an anonymous journal stay uncertain. Missing or duplicate party identifiers prevent reliable matching, so the reader skips character journals in that case.
- Journal matching covers known quest IDs, objectives, states and a few tags. Closure alone can include failure. A shared quest may span several acts. Check chapter milestones and outcomes in game, especially when records conflict or repeat. An empty journal is allowed. A missing journal section stops the import. Missing entries alone never establish misses.
- Inventory checks cover mapped items directly held by current party members. Sold items, former owners, storage and items inside containers can escape detection. Learned skills and recognizable party tags supply positive evidence. Missing skill or tag data cannot establish absence.
- Incomplete party information, multiple avatars or repeated custom origins can prevent a reliable roster replacement. Check party settings manually. Gift Bag detection can add recognized modules but cannot establish which ones are off. Enabling Gift Bags in game can disable Steam achievements.
- The reader targets single-part, non-solid LSPK v13 archives with `meta.lsf` and `globals.lsf`. It reads compact LSF v2 and v3 and extended v3, with uncompressed, zlib or LZ4 data. Extended v2 is rejected. Zlib requires browser support for `DecompressionStream`.
- Limits include 128 MiB per input file, 192 MiB per decoded file or section, 384 MiB cumulative decoding and 50,000 archive entries. The browser sets a 30-second parser timeout including the file read. Without a worker, synchronous decoding may delay cancellation. If a file fails, wait for the game to finish saving and try a fresh local copy. Manual tracking remains available.

## Undo and recovery

**Undo save sync** restores the affected profile to its pre-sync state, including after reload. There is one undo copy across all profiles. Use it before another sync or any edit to that profile, including switching its saved act. JSON exports do not carry undo history. Clearing site data can remove profiles, recovery data and undo together.

Use one editing tab at a time. The app checks the stored data before and after writes, but simultaneous writes can still race. If a preview goes stale, reopen it against the intended profile. If storage reports a problem, close the dialog and follow the warning.

- Export **current JSON** before leaving the tab, especially if edits are unsaved. Also export original data and the recovery copy when offered. Keep both versions until you know which to use.
- Allow site storage or free space and retry. If the undo copy could not be saved, sync was cancelled. If only the recovery copy failed, the main profile was saved. Check it before retrying.
- **Load browser profiles** discards this tab's edits. **Restore last good copy** uses the browser's recovery data when the primary copy is unreadable or missing. **Replace browser data with this tab** overwrites the browser profiles and recovery copy.
- For an exported backup, open **Profiles → JSON Backup & Transfer**. Use **Upload File** or **Preview Pasted JSON**. Check the counts and active profile before confirming. A full backup replaces all profiles and account tracking. A single profile adds a playthrough. Unversioned, v1 and v2 backups are supported.

## Optional offline check

For a local checkout, use Node 22 and install the locked dependencies once with `npm ci`. Installation may need network access. From the project root, run the following offline with a path to one finished save outside the repository.

```sh
npm run --silent check:save -- "/path/to/a-copy.lsv"
```

The checker opens only the specified save for reading. It checks the size before reading and uses a temporary in-memory profile to preview, apply defaults, reload, restore JSON and undo. It prints a generic result and exits 0 for success or 1 for failure. Keep `--silent` so npm does not echo the file path. Your shell may still record the command. Do not upload saves, private paths or profile exports.

A pass means this file completed the local workflow. Compare the browser preview with your journal and party before relying on any match. The check cannot establish whether the game's flags match the intended quest outcomes.

## Regression coverage

Run `npm test -- src/save/__tests__/pipeline` for generated binary cases across all four acts. These exercise the parser, campaign catalog, review choices, profile storage, advisor, JSON restore and undo in Node, plus the offline command with synthetic input. Cases include conflicting journal records, incomplete rosters, Gift Bag coverage, stale previews and malformed files. No player saves were used. Real game builds, mod combinations, multiplayer saves, browser permissions and browser storage behavior remain unverified by these tests.
