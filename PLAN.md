# How Getup works

**Rule: nothing paid beyond your Claude plan.** No API key, no try-on service.

Status: first version. All screens are built and in use with a real closet.

## Parts

Getup is a private Claude artifact: a web page on claude.ai that can ask Claude questions, store photos and remember things. It opens on a phone, tablet or computer signed in to Claude.

| Part | How |
|---|---|
| Screens | One HTML page, `app/index.html`. No build step, no server |
| Tags, outfits, reasons, packing | The page asks Claude, using your plan |
| Tags, feedback, style notes | The artifact's own database |
| Photos | The artifact's own file storage |
| Cut-outs | Made on your device when you add photos |
| Weather | Claude searches for it by city. You can correct it |

## Sorting clothes

- **Kind:** jackets, hoodies and sweaters, tops, pants, shorts, skirts, dresses, shoes, extras, each split further (jeans, chinos, dress pants, sweatpants).
- **Good for:** Gym, Errands, Office, Everyday, Party, Formal, Home. Search and Today use this.
- **Layers:** a hoodie or sweater goes over a top. A sweatshirt is the top itself. Claude adds a jacket to any of these only when it is cold: a low of 2°C (36°F) or less at home, 8°C (46°F) on a trip.

## Showing an outfit

Claude can look at pictures but cannot make photo-real ones. Pasting cut-outs over a photo of the wearer looked bad, because their own clothes showed around the edges, so the app does not use one.

Instead, each cut-out is measured once (shoulders, body width, waist) and scaled to a typical real size. Tops hang from the shoulders, bottoms from the waist, and jackets and zip hoodies hang open over the top.

This shows color, proportion and layering, not fit. A piece cropped from a photo is shown laid flat instead.

## Learning how you dress

Claude does not retrain itself. The app keeps notes and gives them to Claude with every request.

1. It records what you wore, liked, skipped and swapped, with the occasion and weather.
2. It keeps separate notes for each occasion, and updates them after every few outfits.
3. You can read and edit the notes in My style.

## When Claude is used

- **When you ask:** picking an outfit (with the weather lookup), Another, filling in the rest in Build, trip packing, and tagging new photos.
- **Now and then:** updating style notes, after about every five outfits.
- **Never:** opening the app, browsing, searching your closet, swapping, building by hand, liking or logging.

The day's outfit is saved, so reopening the app does not ask again.

## Storage limits

From Claude's help center, December 2026, per artifact: 5,000 files and 1 GB in total. Tags, history and notes are separate: 100 MB or 25,000 records. A piece takes about 50 KB, so a few hundred pieces fit easily.

The app has no export button. Ask Claude Code for a copy of the tags and notes if you want one.

## Not tested yet

- Cutting apart photos of real clothes laid out. The first closet came from ready-made cut-outs.
- How well Claude finds pieces in photos of worn outfits.
- How much of a plan's usage a normal day takes.
- Setup by someone else from the README.
