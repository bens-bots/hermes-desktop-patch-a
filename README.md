# Hermes Desktop — Patch A (preview panes always stack)

**Scope:** only Patch A from the ai-nuc-01 working tree. Patches B (password-login
redirect) and C (lockfile cleanup) are intentionally **not** included.

**Effect:** file previews (`preview-tile:*`) always stack as tabs in the shared right
rail instead of each docking its own split zone — VS Code-style tabs. Drag-drop
collapses any edge position to the tab strip; non-preview panes keep their own split
zones.

## Files (4)

Relative to `apps/desktop/` in the upstream hermes-agent clone:

| File | Change |
|---|---|
| `src/components/pane-shell/tree/store.ts` | +38 — `adoptContributedPanes` anchors previews to an existing preview's group, inserts at `'center'`; `moveTreePanes` collapses any preview drop to the tab strip |
| `src/components/pane-shell/tree/renderer/drag-session.ts` | +8 — `startPaneDrag` collapses any preview drag edge to `'center'` (honest drag highlight) |
| `src/components/pane-shell/tree/preview-stack.test.ts` | new — drag-to-edge / drag-to-center collapse to one strip |
| `src/components/pane-shell/tree/preview-open-stacks.test.ts` | new — real `adoptContributedPanes` path: 2nd/3rd previews join the first's group |

## Apply on macOS

Two ways — pick one:

### A) Copy the patched files (simplest)
```bash
# from your stock upstream clone (hermes-agent), copy the 4 files in
# this repo's desktop/ tree over their counterparts
cp desktop/src/components/pane-shell/tree/store.ts                 apps/desktop/src/components/pane-shell/tree/store.ts
cp desktop/src/components/pane-shell/tree/renderer/drag-session.ts apps/desktop/src/components/pane-shell/tree/renderer/drag-session.ts
cp desktop/src/components/pane-shell/tree/preview-stack.test.ts         apps/desktop/src/components/pane-shell/tree/preview-stack.test.ts
cp desktop/src/components/pane-shell/tree/preview-open-stacks.test.ts   apps/desktop/src/components/pane-shell/tree/preview-open-stacks.test.ts
```

### B) `git apply` the diff (keeps it reviewable)
```bash
cd <your hermes-agent clone>
git apply --verbose patch-a.diff
```

## Verify
```bash
cd apps/desktop
npm run test -- src/components/pane-shell/tree/preview-stack.test.ts
npm run test -- src/components/pane-shell/tree/preview-open-stacks.test.ts
```
Both pass → previews stack as tabs; non-preview panes keep their own zones.

## Build / run the desktop app
```bash
cd apps/desktop && npm install
npm run dev            # dev run, launches Electron w/ live backend
npm run build          # production build
npm run electron:build # packaged .app / .dmg (needs signing/notarization; dev skips it)
```
Note: the prebuilt installer from the website won't carry Patch A — you must build from source.
