<p align="center"><img src="app/logo.svg" width="88" alt=""></p>

<h1 align="center">Getup</h1>

<p align="center"><b>Your whole closet, on your phone. Flick through it until the outfit feels right.</b></p>

![Getup on an iPad: an olive bomber, white shirt, jeans and loafers on a cream wall, with a row of clothes to scroll for each part of the outfit](screenshots/today.png)

You own more outfits than you wear. Getup hangs up everything you have, puts one full outfit in front of you, and lets you swap any part of it with your thumb. Stuck? Claude checks the weather, looks at what you are doing today, and dresses you from your own clothes.

It lives privately inside your Claude account. No new app account, no API key, and nothing to pay beyond your Claude plan.

## Try things on without the pile on the bed

<img src="screenshots/swipe.gif" width="280" align="right" alt="Scrolling a row of trousers and jackets on a phone while the outfit above changes to match">

**Scroll, and the outfit changes.** The next and previous pieces wait on either side, so you always see what is coming.

**Say where you are going.** Everyday, office, gym, party, or type your own: a wedding, a gallery opening, a long flight.

**Love the jacket, not the rest?** Tap it to keep it, then **Fill the rest**. Claude builds around it and tells you why it chose each piece.

**It learns you.** What you wear, like and swap turns into short notes in plain words. You can read them, and correct them.

<br clear="right">

## Everything has a place

| Laid flat | Closet | Trips |
|---|---|---|
| ![A jacket, shirt, jeans and loafers laid side by side](screenshots/flat.png) | ![Jackets and sweaters hanging on rails](screenshots/closet.png) | ![A packing list for Lisbon with two of eight pieces packed](screenshots/trip.png) |
| See every piece whole, even the shirt under the jacket | Your clothes hanging on rails, by kind. Search "black jeans" and there they are | A small bag that mixes well, with an outfit for each part of the trip |

There is also **Looks**, for the outfits worth wearing again, and **You**, with the colors in your closet and what Claude has learned.

Made for iPhone and iPad first. It also runs on a computer, and should on Android, which is not tested yet. The clothes in these pictures are drawn samples: your closet starts empty, ready for yours.

## Get yours in three steps

You need a Claude account that can create artifacts, and Claude Code signed in to it.

1. Download or clone this folder and open it in Claude Code.
2. Say **"Set up my closet."**
3. Open the link Claude gives you. The app walks you through adding photos and a few questions.

On your phone or iPad, open the same link signed in to the same Claude account.

## Taking photos

The app explains this when you add clothes. The short version:

- Lay 4 to 6 pieces on a plain sheet that contrasts with them, near a window, with a hand's width between them. The app cuts them apart.
- Photograph coats, prints and favorites one at a time. They come out sharper.
- Shoot from directly above, with sleeves and hems in the frame. No hands, hangers or pets.
- Photos of outfits you already wore work too. They also teach Claude your style.
- Start with about 25 pieces you actually wear, and add the rest later.

Keep your originals. Only use photos of yourself, or of an adult who has agreed to it.

## Privacy

- Your copy is yours. Your photos, tags and notes are stored with that page in your Claude account, not in this folder.
- Do not share your page's link. Share this folder instead, so each person gets an empty closet of their own.
- What you write about your looks and style goes to Claude only when it picks or packs for you, never into a web search. Both are optional.
- To get the weather, Claude searches the web for your city. For a trip, it searches for the place and dates.
- Deleting the page deletes the photos in it.

## What it costs

Nothing beyond your Claude plan. Tagging photos, picking outfits, checking weather, packing and updating notes count toward your plan's usage. Browsing, searching, building by hand and seeing outfits put together do not.

## In this folder

| File | What it is |
|---|---|
| `app/index.html` | The whole app, built from `src/`. This is the only file you need |
| `src/` | The source, in React and TypeScript |
| `CLAUDE.md` | Setup steps and rules for Claude |
| `PLAN.md` | How the app works, and what is not tested yet |
| `graphify-out/` | A map of the code, so Claude can find its way without reading every file |

## Change the app

You need Node 24 or later.

1. `npm install`
2. `npm run dev` opens the app with drawn sample clothes and canned answers. Nothing leaves your computer except the font request to Google Fonts. Add `?new` to the address for an empty closet.
3. `npm test`, then `npm run build` to write `app/index.html`.
