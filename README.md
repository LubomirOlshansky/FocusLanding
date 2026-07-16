# FocusRitual — Landing Page

Static landing page for FocusRitual. No build step, no dependencies —
plain HTML/CSS/JS styled with the app's design system
(dark sanctuary palette, single `#b7c8db` tint, Inter Light, atmospheric motion).

The page reads as one continuous ritual: it fades in from black on arrival,
darkens as you scroll toward the philosophy section, then lifts again for the
download moment. Sections are separated by phase waypoints
(AMBIENT · INTENTION · REST · STILLNESS · BEGIN), not background bands.

## The room

The hero and the head-tracking section render the app's Space as live HTML —
you at the centre, sounds on a circle, angle = direction, distance = presence.
`initRooms()` in `script.js` borrows two behaviours from the product itself:
placed sounds drift ±3° on their own 30–60s period (orbit flow), and each dot
chases the yaw on its own ~210ms time constant, so a turning room lags into
place like a constellation rather than a rigid plate. Screen angle = world
angle + yaw, matching `SpaceGeometry` in the app.

Markup is declarative — a `.room` with `data-room`, and one `.room-dot` per
sound carrying `data-angle` (0° = in front of you, +90° = your right),
`data-dist` (0–1, where 1 is the outer ring) and `data-vol` (drives size and
brightness). Add `data-room-yaw="pointer"` to make a room turn against the
pointer, standing in for AirPods; without it the room only drifts. Under
`prefers-reduced-motion` the dots are placed once and the loop never starts.

## Preview locally

```bash
cd landing
python3 -m http.server 8000
# open http://localhost:8000
```

`?noreveal` in the URL disables the scroll-reveal animations (useful for
screenshots/debugging); `&scrollto=<section-id>` jumps to a section on load.

## Deploy to Vercel

Option A — separate repo (recommended for a public page):

```bash
cd landing
git init && git add . && git commit -m "FocusRitual landing page"
# create a GitHub repo, push, then import it at vercel.com/new
```

Option B — Vercel CLI, straight from this folder:

```bash
npm i -g vercel
cd landing
vercel --prod
```

No framework preset needed — Vercel auto-detects a static site.

## Before going live

- [ ] Add screenshots — see `screenshots/README.md` for the exact list
- [ ] Add `og-image.png` (1200×630) for social previews
- [ ] Replace the `#` hrefs on `#appstore-link` and `#googleplay-link` in
      `index.html` with the real store URLs, and remove the
      "Coming soon" note
- [ ] Regenerate the QR codes with the real URLs (see below)

## Regenerating the QR codes

`assets/qr-appstore.svg` and `assets/qr-googleplay.svg` currently encode
placeholder store URLs. When the real links exist:

```bash
npm i qrcode
node -e "
const QRCode = require('qrcode'); const fs = require('fs');
const t = [
  ['assets/qr-appstore.svg',   'REAL_APP_STORE_URL'],
  ['assets/qr-googleplay.svg', 'REAL_GOOGLE_PLAY_URL'],
];
(async () => { for (const [f, url] of t) {
  fs.writeFileSync(f, await QRCode.toString(url, { type: 'svg',
    errorCorrectionLevel: 'M', margin: 0,
    color: { dark: '#e0e6f1ff', light: '#00000000' } }));
}})();
"
```

(Light modules on transparent — matches the palette; iOS and Android camera
apps both scan inverted codes.)
