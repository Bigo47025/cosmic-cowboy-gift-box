<div align="center">

<img src="assets/logo.png" alt="Cosmic Cowboy logo: a cowboy on a cow under a UFO" width="120">

# Cosmic Cowboy Gift Box Builder

**Fill a 3, 4 or 6-jar box with Cosmic Cowboy dry mixes, add a note, and make a gift card to print or share.**

[**Open the live app**](https://bigo47025.github.io/cosmic-cowboy-gift-box/)

<img src="screenshots/phone-box.png" alt="Phone screenshot of the gift box preview with four jars" width="240"> &nbsp; <img src="screenshots/gift-card.png" alt="Gift card image with four jars and a note" width="240">

</div>

## What it does

- **Pick a box:** 3, 4 or 6 slots, or start from a gift idea (Sunday Breakfast, Comfort Supper, Pantry Starter).
- **Fill it your way:** tap a slot, tap a jar. Change a jar's size or remove it. Repeat jars are fine.
- **Live box preview** with your jars, a ribbon in gold, orange or cream.
- **Make it personal:** To, From and a 200-character gift note.
- **Gift card:** share or download a 1080 x 1350 PNG, or print a clean card plus order note from the browser.
- **Order note:** a plain-text list of the jars, sizes and what each contains, with your note, ready to copy and send.
- **No checkout, no payments, no prices.** It builds a note only. Pickup is in Greendale, Indiana.
- **Private:** names and notes stay in your browser. No server, no accounts, no tracking.

## The product data

`data/products.json` holds the dry-mix jars with names, label ingredients, allergens and sizes copied from the jar labels. The label on the jar is always the final word, and allergens are worth asking about before you gift anything. Gift box ideas live in `data/presets.json`.

## Run it locally

```bash
npm run serve          # then open http://localhost:8080
npm test               # unit tests for the box logic (Node 18+)
npm run test:browser   # headless Chromium checks (needs puppeteer-core and Chrome)
```

The browser tests cover all three box sizes, tapping and replacing jars, presets, the note and order text, the card image, and the print layout, on a phone and a desktop viewport.

Cosmic Cowboy is a small homestead-goods brand from Greater Cincinnati. See the [Cosmic Cowboy page](https://bigo47025.github.io/cosmic-cowboy/).

## License

MIT. Brand marks belong to Cosmic Cowboy.
