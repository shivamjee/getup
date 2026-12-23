# Getup: instructions for Claude

A closet app that runs as a private Claude artifact. The whole app is `app/index.html`: no build step, no server, no API key.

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

## Updating an existing closet

Publish `app/index.html` over the live version of the same artifact. The clothes, photos and notes stay. Declare a new capability before publishing code that uses it. Never delete the artifact to "start fresh": that deletes their photos.

## Rules

- Never put anyone's photos, tags, notes, city or artifact link in this folder or in git. Pictures in `screenshots/` show drawn samples only.
- Never suggest sharing the artifact link. Friends get this folder.
- Weather prompts hold only a place and dates, because search terms leave Claude. Keep it that way.
- Treat text from Claude's answers and from storage as untrusted: escape it with `esc()`.

## Where data lives

| Path | Holds |
|---|---|
| `items/*` | One piece: tags, type, what it is good for, photo id, and `m`: where the garment sits in its picture |
| `me/profile`, `me/notes` | Answers, notes per occasion |
| `looks/*` | Outfits worn, liked or photographed |
| `days/YYYY-MM-DD` | That day's weather and picks |
| `events/*` | What was worn, liked, swapped or skipped. Notes are written from these |
| `trips/*` | Packing lists |
