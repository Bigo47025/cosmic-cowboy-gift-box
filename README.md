<div align="center">

<a href="https://bigo47025.github.io/cosmic-cowboy-gift-box/"><img src="docs/hero.png" alt="Cosmic Cowboy Gift Box Builder screenshot" width="100%"></a>

# Cosmic Cowboy Gift Box Builder

**Fill a 3, 4 or 6-jar box, add a note, and print or share a gift card. No checkout.**

<a href="https://bigo47025.github.io/cosmic-cowboy-gift-box/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-f5b942?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Canvas" src="https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/cosmic-cowboy-gift-box/)

</div>

**Fill a 3, 4 or 6-jar box with Cosmic Cowboy dry mixes, add a note, and make a gift card to print or share.**

## Features

- **Pick a box:** 3, 4 or 6 slots, or start from a gift idea (Sunday Breakfast, Comfort Supper, Pantry Starter).
- **Fill it your way:** tap a slot, tap a jar. Change a jar's size or remove it. Repeat jars are fine.
- **Live box preview** with your jars, a ribbon in gold, orange or cream.
- **Make it personal:** To, From and a 200-character gift note.
- **Gift card:** share or download a 1080 x 1350 PNG, or print a clean card plus order note from the browser.
- **Order note:** a plain-text list of the jars, sizes and what each contains, with your note, ready to copy and send.
- **No checkout, no payments, no prices.** It builds a note only. Pickup is in Greendale, Indiana.
- **Private:** names and notes stay in your browser. No server, no accounts, no tracking.

## How it works

### The product data

`data/products.json` holds the dry-mix jars with names, label ingredients, allergens and sizes copied from the jar labels. The label on the jar is always the final word, and allergens are worth asking about before you gift anything. Gift box ideas live in `data/presets.json`.

## Tech

- JavaScript
- HTML5 Canvas
- JSON data
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/cosmic-cowboy-gift-box.git
cd cosmic-cowboy-gift-box
python3 -m http.server 8000   # then open http://localhost:8000
```

```bash
npm run serve          # then open http://localhost:8080
npm test               # unit tests for the box logic (Node 18+)
npm run test:browser   # headless Chromium checks (needs puppeteer-core and Chrome)
```

The browser tests cover all three box sizes, tapping and replacing jars, presets, the note and order text, the card image, and the print layout, on a phone and a desktop viewport.

Cosmic Cowboy is a small homestead-goods brand from Greater Cincinnati. See the [Cosmic Cowboy page](https://bigo47025.github.io/cosmic-cowboy/).

## Project structure

```text
cosmic-cowboy-gift-box/
├── assets/
│   ├── css/  # styles
│   │   └── style.css
│   ├── img/  # icons and images
│   │   └── logo.png
│   └── js/  # app code
│       ├── app.js
│       ├── common.js
│       └── gift-core.js
├── data/  # data files the app reads
│   ├── presets.json
│   └── products.json
├── docs/
│   ├── screenshots/  # screenshots used in this README
│   │   ├── desktop-box.png
│   │   ├── desktop-top.png
│   │   ├── gift-card.png
│   │   ├── phone-box.png
│   │   ├── phone-top.png
│   │   └── print-view.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── browser.test.js
│   └── gift.test.js
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
├── package.json
└── README.md
```

## License

Released under the [MIT License](LICENSE).

Brand marks belong to Cosmic Cowboy.
