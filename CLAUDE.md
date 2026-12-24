# Getup: instructions for Claude

A closet app that runs as a private Claude artifact. It ships as one file, `app/index.html`, built from `src/` (React, TypeScript, Vite). No server, no API key.

## When the user says "set up my closet"

1. Check whether they already have an artifact titled "Getup". If so, ask whether to update that one or make a new one.
2. Create a new artifact from `app/index.html`, titled `Getup`, icon `hanger`. Leave it private.
3. Declare exactly these capabilities on it:

   ```json
   {
     "db": { "rules": [{ "path": "", "read": "owner", "write": "owner" }] },
     "assets": {},
     "sample": { "images": true, "webSearch": true }
   }
   ```

   The rule keeps every saved row readable by the owner only. Do not loosen it.
4. Check it: list the `items` collection. It should be empty.
5. Give them the link and say the app guides them from there. Do not add sample clothes or fill in answers for them.

If artifacts or one of these capabilities are not available on their account, say which one is missing. Do not swap in a paid service or an API key.

## Finding your way in the code

Start here, then open only the lines you need:

| To change | Look in |
|---|---|
| Tabs, page frame, navigation | `src/ui/App.tsx` |
| Today: occasions, picking, keeping a piece, the scrolling rows | `src/ui/Today.tsx`, `Strip` and `Mixer` in `src/ui/Stage.tsx` |
| How an outfit is laid out, what may be worn together | `src/lib/outfit.ts` (tested) |
| Everything asked of Claude: picks, weather, tagging, packing, notes | `src/lib/ask.ts` |
| Saving and loading | `src/lib/store.ts` |
| Kinds, uses, search | `src/lib/tags.ts` |
| Cutting clothes out of photos | `src/lib/photo.ts` |
| Sheets, thumbnails, shared buttons | `src/ui/bits.tsx` |
| Look and spacing | `src/app.css`, `src/theme.ts` |

`graphify-out/` holds a map of `src/`, made by [graphify](https://pypi.org/project/graphifyy/). It matches names, not sentences, so ask with exact ones:

- `graphify explain "Strip"`: where it is and what uses it. `graphify affected "suggest"`: what a change could break. `graphify path "Today" "suggest"`: how two parts connect.
- No `graphify` command? Use the table above. Do not install it unasked.
- After changing `src/`, run `graphify update .` and commit the result. It uses none of your Claude plan.
- Never read `app/index.html`, `package-lock.json`, `graphify-out/graph.json` or `src/figures/kernel.js` whole: they are large, and generated or copied.

## Changing the app

- Edit `src/`, never `app/index.html`: the build overwrites it.
- `npm install` once. `npm run dev` runs it with drawn samples (`?new` for an empty closet, `?offline` for no Claude). `npm test`, then `npm run build`.
- `src/lib` holds the logic, `src/ui` the screens, `src/figures` the Hairline figures (`kernel.js` is a copy, do not edit it), `src/dev` the samples, which never reach the build.
- Look at phone (375 wide), iPad (768 and 1180) and both color schemes before publishing. Text sizes are 12, 14, 16, 28, 40, 48 and touch targets are 44px.

## Updating an existing closet

Publish `app/index.html` over the live version of the same artifact. The clothes, photos and notes stay. Declare a new capability before publishing code that uses it. Never delete the artifact to "start fresh": that deletes their photos.

## Rules

- Never put anyone's photos, tags, notes, city or artifact link in this folder or in git. Pictures in `screenshots/` show drawn samples only, in dark mode.
- Never suggest sharing the artifact link. Friends get this folder.
- Weather prompts hold only a place and dates, because search terms leave Claude. Keep it that way.
- Treat text from Claude's answers and from storage as untrusted: let React print it as text, never `dangerouslySetInnerHTML`, and link only to http or https addresses.

## Where data lives

| Path | Holds |
|---|---|
| `items/*` | One piece: tags, type, what it is good for, photo id, and `m`: where the garment sits in its picture |
| `me/profile`, `me/notes` | Answers, notes per occasion |
| `looks/*` | Outfits worn, liked or photographed |
| `days/YYYY-MM-DD` | That day's weather and picks |
| `events/*` | What was worn, liked, swapped or skipped. Notes are written from these |
| `trips/*` | Packing lists |
