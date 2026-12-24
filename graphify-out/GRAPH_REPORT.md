# Graph Report - getup  (2026-12-23)

## Corpus Check
- 25 files · ~24,282 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 266 nodes · 872 edges · 13 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.66)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `066715c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Looks, trips and figures
- Outfit building and Today
- App shell, You and learning
- Adding and cutting photos
- Sample closet for development
- Asking Claude
- Saved data
- Today.tsx
- Closet, search and tags
- Drawn sample clothes
- App.tsx
- Figure types

## God Nodes (most connected - your core abstractions)
1. `Today()` - 27 edges
2. `Add()` - 21 edges
3. `useStore()` - 20 edges
4. `get()` - 19 edges
5. `useNav()` - 17 edges
6. `useTry()` - 17 edges
7. `pack()` - 15 edges
8. `occasions()` - 14 edges
9. `clean()` - 14 edges
10. `suggest()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `mount()` --indirect_call--> `now()`  [INFERRED]
  src/figures/rail.js → src/lib/store.ts
- `Today()` --indirect_call--> `pool()`  [INFERRED]
  src/ui/Today.tsx → src/lib/ask.ts
- `suggest()` --indirect_call--> `get()`  [INFERRED]
  src/lib/ask.ts → src/lib/store.ts
- `pack()` --indirect_call--> `get()`  [INFERRED]
  src/lib/ask.ts → src/lib/store.ts
- `hang()` --indirect_call--> `clip()`  [INFERRED]
  src/lib/outfit.ts → src/ui/Today.tsx

## Import Cycles
- None detected.

## Communities (13 total, 0 thin omitted)

### Community 0 - "Looks, trips and figures"
Cohesion: 0.14
Nodes (26): PILES, all(), blob(), checkPacked(), dropLook(), dropTrip(), nice(), Trip (+18 more)

### Community 1 - "Outfit building and Today"
Cohesion: 0.16
Nodes (28): choices(), FRAME, Get, hang(), has(), Hung, put(), slotAt() (+20 more)

### Community 2 - "App shell, You and learning"
Cohesion: 0.18
Nodes (20): fresh(), learn(), maybeLearn(), ALWAYS, Profile, saveNotes(), saveProfile(), State (+12 more)

### Community 3 - "Adding and cutting photos"
Cohesion: 0.17
Nodes (23): tag(), Blob8, canvas(), crop(), cut(), Cutter, flatten(), goodFit() (+15 more)

### Community 4 - "Sample closet for development"
Cohesion: 0.10
Nodes (22): assets, db, doc(), id(), it(), ITEMS, json(), listeners (+14 more)

### Community 5 - "Asking Claude"
Cohesion: 0.21
Nodes (23): about(), ask(), cold(), findWorn(), layers(), limits(), line(), needImages() (+15 more)

### Community 6 - "Saved data"
Cohesion: 0.13
Nodes (19): mk(), arr(), connect(), Day, editItem(), failed(), flush(), Look (+11 more)

### Community 7 - "Today.tsx"
Cohesion: 0.21
Nodes (22): feels(), MAX, dropPick(), key(), log(), lookOf(), now(), occasions() (+14 more)

### Community 8 - "Closet, search and tags"
Cohesion: 0.16
Nodes (19): biggest(), dropItem(), dropPhoto(), byKind(), BYSTYLE, FILL, find(), FIRST (+11 more)

### Community 9 - "Drawn sample clothes"
Cohesion: 0.27
Nodes (8): added, draw(), folds(), line(), mix(), S, samplePhotos(), SHAPES

### Community 10 - "App.tsx"
Cohesion: 0.14
Nodes (15): onSaveError(), oops(), Guard, Lit(), marked(), theme, App(), kept() (+7 more)

### Community 11 - "Figure types"
Cohesion: 0.50
Nodes (3): */figures/case.js, */figures/kernel.js, */figures/rail.js

## Knowledge Gaps
- **40 isolated node(s):** `q`, `ITEMS`, `wx`, `listeners`, `db` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get()` connect `Outfit building and Today` to `Looks, trips and figures`, `App shell, You and learning`, `Asking Claude`, `Saved data`, `Today.tsx`, `Closet, search and tags`, `App.tsx`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Why does `clean()` connect `Saved data` to `Outfit building and Today`, `App shell, You and learning`, `Adding and cutting photos`, `Asking Claude`, `Closet, search and tags`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Today()` (e.g. with `pool()` and `get()`) actually correct?**
  _`Today()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 10 inferred relationships involving `get()` (e.g. with `pack()` and `suggest()`) actually correct?**
  _`get()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `q`, `ITEMS`, `wx` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Looks, trips and figures` be split into smaller, more focused modules?**
  _Cohesion score 0.13911290322580644 - nodes in this community are weakly interconnected._
- **Should `Sample closet for development` be split into smaller, more focused modules?**
  _Cohesion score 0.10333333333333333 - nodes in this community are weakly interconnected._