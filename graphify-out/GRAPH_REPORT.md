# Graph Report - .  (2026-12-23)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 260 nodes · 856 edges · 10 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.66)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5c6673ac`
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
- Closet, search and tags
- Drawn sample clothes
- Figure types

## God Nodes (most connected - your core abstractions)
1. `Today()` - 25 edges
2. `Add()` - 21 edges
3. `useStore()` - 20 edges
4. `get()` - 19 edges
5. `useNav()` - 17 edges
6. `useTry()` - 17 edges
7. `pack()` - 15 edges
8. `occasions()` - 14 edges
9. `clean()` - 14 edges
10. `App()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `mount()` --indirect_call--> `now()`  [INFERRED]
  src/figures/rail.js → src/lib/store.ts
- `Today()` --indirect_call--> `pool()`  [INFERRED]
  src/ui/Today.tsx → src/lib/ask.ts
- `suggest()` --indirect_call--> `get()`  [INFERRED]
  src/lib/ask.ts → src/lib/store.ts
- `pack()` --indirect_call--> `get()`  [INFERRED]
  src/lib/ask.ts → src/lib/store.ts
- `App()` --indirect_call--> `get()`  [INFERRED]
  src/ui/App.tsx → src/lib/store.ts

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Looks, trips and figures"
Cohesion: 0.13
Nodes (31): PILES, Hung, all(), blob(), checkPacked(), dropLook(), dropTrip(), get() (+23 more)

### Community 1 - "Outfit building and Today"
Cohesion: 0.12
Nodes (41): choices(), FRAME, Get, hang(), has(), MAX, put(), slotAt() (+33 more)

### Community 2 - "App shell, You and learning"
Cohesion: 0.12
Nodes (33): fresh(), learn(), maybeLearn(), ALWAYS, occasions(), onSaveError(), oops(), Profile (+25 more)

### Community 3 - "Adding and cutting photos"
Cohesion: 0.16
Nodes (22): biggest(), Blob8, canvas(), crop(), cut(), Cutter, flatten(), goodFit() (+14 more)

### Community 4 - "Sample closet for development"
Cohesion: 0.10
Nodes (22): assets, db, doc(), id(), it(), ITEMS, json(), listeners (+14 more)

### Community 5 - "Asking Claude"
Cohesion: 0.20
Nodes (25): about(), ask(), cold(), findWorn(), layers(), limits(), line(), needImages() (+17 more)

### Community 6 - "Saved data"
Cohesion: 0.10
Nodes (19): arr(), connect(), Day, editItem(), failed(), flush(), Look, Notes (+11 more)

### Community 8 - "Closet, search and tags"
Cohesion: 0.16
Nodes (21): dropItem(), dropPhoto(), byKind(), BYSTYLE, COLORS, FILL, find(), FIRST (+13 more)

### Community 9 - "Drawn sample clothes"
Cohesion: 0.27
Nodes (8): added, draw(), folds(), line(), mix(), S, samplePhotos(), SHAPES

### Community 11 - "Figure types"
Cohesion: 0.50
Nodes (3): */figures/case.js, */figures/kernel.js, */figures/rail.js

## Knowledge Gaps
- **40 isolated node(s):** `q`, `ITEMS`, `wx`, `listeners`, `db` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get()` connect `Looks, trips and figures` to `Outfit building and Today`, `App shell, You and learning`, `Asking Claude`, `Saved data`, `Closet, search and tags`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Why does `clean()` connect `Asking Claude` to `Outfit building and Today`, `App shell, You and learning`, `Adding and cutting photos`, `Saved data`, `Closet, search and tags`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Today()` (e.g. with `pool()` and `get()`) actually correct?**
  _`Today()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 10 inferred relationships involving `get()` (e.g. with `pack()` and `suggest()`) actually correct?**
  _`get()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `q`, `ITEMS`, `wx` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Looks, trips and figures` be split into smaller, more focused modules?**
  _Cohesion score 0.12660028449502134 - nodes in this community are weakly interconnected._
- **Should `Outfit building and Today` be split into smaller, more focused modules?**
  _Cohesion score 0.11627906976744186 - nodes in this community are weakly interconnected._