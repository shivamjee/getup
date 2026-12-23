<img src="app/logo.svg" width="72" alt="">

# Getup

A private closet app that runs inside your own Claude account. Claude tags your clothes, picks an outfit for the weather and your day, and learns how you dress.

![Today: an office outfit for a cool day, with a reason for each piece](screenshots/today.png)

- **Today:** choose or search what you are dressing for (gym, grocery run, dinner) to see the pieces that suit it. Then get one outfit for the weather, with a reason for each piece. Swap, like, or ask for another.
- **Closet:** every piece, sorted by kind (jeans, dress pants, gym shorts, hoodies) and by what it is good for, in a grid or on a rail.
- **Build:** mix your own outfit, or let Claude fill in the rest.
- **Looks:** outfits you wore, liked, saved or photographed, ready to wear again.
- **Trips:** a small packing list from your own clothes, with outfits for the day, evenings, the hotel, the gym or something formal.
- **My style:** what Claude has learned about you, in plain words you can edit.
- **Profile:** your city, dress code and other answers. You can run setup again from here.

Outfits are shown put together as worn, or laid flat.

| Closet | Pack for a trip |
|---|---|
| ![Closet: clothes in a grid with filters](screenshots/closet.png) | ![Trip: a packing list with day, evening and hotel outfits](screenshots/trip.png) |

The clothes in these pictures are drawn samples. Your closet starts empty.

## Set it up

You need a Claude account that can create artifacts, and Claude Code signed in to it.

1. Download or clone this folder and open it in Claude Code.
2. Say **"Set up my closet."**
3. Open the link Claude gives you. The app walks you through adding photos and a few questions.

On an iPhone, iPad or Android phone, open the same link signed in to the same Claude account.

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
- To get the weather, Claude searches the web for your city. For a trip, it searches for the place and dates.
- Deleting the page deletes the photos in it.

## What it costs

Nothing beyond your Claude plan. Tagging photos, picking outfits, checking weather, packing and updating notes count toward your plan's usage. Browsing, searching, building by hand and seeing outfits put together do not.

## In this folder

| File | What it is |
|---|---|
| `app/index.html` | The whole app |
| `CLAUDE.md` | Setup steps and rules for Claude |
| `PLAN.md` | How the app works, and what is not tested yet |
