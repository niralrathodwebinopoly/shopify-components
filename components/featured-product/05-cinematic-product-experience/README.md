# 05 — Cinematic Product Experience

Cinematic featured-product composition: native HTML5 demonstration video beside a premium purchase panel — benefits, variant pricing, size selection, scroll-in reveal motion and the documented cart hook. Dark editorial treatment, mobile-first compact stacking.

## Files

```
index.html   — markup + canonical demo product record (JSON in <script>)
style.css    — scoped styles, tokens as CSS variables
script.js    — video control, variants, reveals, cart hook (multi-instance safe)
assets/
  video/     — demo-application.mp4 + poster-1280w/2048w .webp/.jpg
  images/    — product stills (WebP + JPEG variants)
  fonts/     — self-hosted WOFF2 + OFL licenses
preview.webp — gallery thumbnail
```

## Video behaviour (deliberate decisions)

- **Never autoplays.** Playback is user-initiated only — the most honest accessible default, and compliant with the strictest reading of reduced-motion requirements. Browsers also block most autoplay anyway.
- `preload="none"` + poster: the 8.3 MB video payload is never fetched until the user presses play. Initial payload is poster + fonts + code only.
- Play/pause is one real `<button>` with dynamic `aria-label`/`aria-pressed`; while playing it recedes to a corner chip (hover/focus restores full contrast).
- **Reduced-motion users:** if `prefers-reduced-motion` is active the video never plays automatically — and if the OS preference changes mid-playback, the video pauses immediately. The poster state is the default experience.
- `loop muted playsinline` — no sound exists in the source footage; the caption says so ("27 seconds, no sound").
- `<noscript>` gets the poster as a plain image with full alt text.
- Captioning/transcript: not applicable to silent demonstration footage; if your replacement video has audio or narration you **must** add `<track kind="captions">`.

## Data pattern

`[data-fpci-product]`: `{ id, title, price, currency, lede, benefits[], variants[{ id, label, price, available }] }`. Benefits list, size radios and price all render from the record. ATC dispatches cancelable **`fp:add-to-cart`** on the root, `detail { productId, variantId, size, quantity, component }` — full contract in component 01's README.

## Reveal motion

Panel elements reveal on scroll-in via IntersectionObserver with staggered delays — enhancement only: without JS, with reduced motion, or without IO support, everything renders fully visible (`is-revealed` fallback). No content is ever hidden behind JS-dependent motion.

## Configuration (CSS variables on `.fpci`)

`--fpci-bg, --fpci-surface, --fpci-ink, --fpci-ink-soft, --fpci-line, --fpci-accent, --fpci-accent-deep, --fpci-font-display, --fpci-font-body, --fpci-radius, --fpci-reveal-dist, --fpci-motion`

## Production replacement notes

- **Replace the demo video** with owned footage. Requirements: MP4/H.264, muted-suitable or captioned, ≤15 MB target, 1280–2048 px wide, plus a representative poster frame. Update the `aria-label`/alt descriptions to match the new footage.
- Benefits/lede are `demo copy` inventions — replace with substantiated merchant claims only.
- `[PLACEHOLDER: …]` doubt cluster items must be replaced with merchant policy facts.

## Accessibility & performance

- Stage keeps a fixed aspect ratio (no CLS); poster is preloaded eager, video never preloads.
- All controls ≥44×44 px, visible focus, logical heading order (single h1).
- Contrast: cream-on-plum palette measured ≥7:1 for body text.
- Video controls work by keyboard; the video element itself pauses on click as a convenience, never required.

## Provenance

- Video: Pexels — Ron Lach, video 8131888 (pexels.com licence). Depicted person — while only hands/forearms are visible, confirm depicted-person clearance requirements for your jurisdiction before commercial reuse; replacing with owned footage removes the question.
- Product stills: Pexels — Tara Winstead (6682948), Alesia Kozik (7796979).
- Fonts: Marcellus + Archivo (SIL OFL 1.1 — licenses in `assets/fonts/`).
