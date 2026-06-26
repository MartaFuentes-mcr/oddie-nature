# ODDIE NATURE

Landing page for ODDIE NATURE — premium functional supplements for dogs and cats.
Editorial / Swiss-brutalist design with a real-time 3D hero product (WebGL).

## Highlights

- **Light editorial design** — warm cream palette, Inter Tight display type, JetBrains Mono labels, olive accent.
- **Real-time 3D bottle** built with Three.js (amber glass, brushed-copper cap, printed label, studio lighting, contact shadow). Reacts to scroll and pointer; falls back to a CSS bottle when WebGL is unavailable.
- **Scroll-pinned hero** that transitions from "LIVE longer." to "THRIVE more."
- **Product family** (Articular / Gut & Immune / Digestive), before/after slider, comparison table, plans, referral, journal and FAQ.
- **Accessibility & performance** — `prefers-reduced-motion` support, keyboard-operable slider, skip link, lazy images, rAF-throttled scroll.

## Structure

```
index.html            Markup
assets/css/style.css  Styles
assets/js/main.js     Interactions (nav, hero, reveals, slider, FAQ)
assets/js/bottle3d.js 3D hero bottle (Three.js)
```

## Run locally

It's a static site — just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Three.js loads from a CDN and the photos from Unsplash, so an internet connection is needed for those assets.

## Notes

This is an independent design study and is not affiliated with any third party.
