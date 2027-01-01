# 03 — Interactive Product Anatomy

Precision-instrument product anatomy: large hero image with configurable percentage-positioned hotspots, synchronized detail panel, numbered feature list (the same content as real text), and a purchase row with the documented cart hook.

## Files

```
index.html   — markup, product record + feature store (JSON in <script> tags)
style.css    — scoped styles, tokens as CSS variables
script.js    — hotspot engine, panel sync, cart hook (multi-instance safe)
assets/
  images/    — responsive WebP + JPEG variants of the hero
  fonts/     — self-hosted WOFF2 + OFL licenses
preview.webp — gallery thumbnail
```

## Configuring hotspots

Hotspots are plain buttons positioned by **percentage of the image box** via data attributes — no JavaScript edits needed:

```html
<button data-fpan-hotspot="crown" data-x="80" data-y="50" …>
```

`data-x`/`data-y` are the centre position in percent (0–100). The key (`crown`) must match an entry in the feature store. After replacing the hero image, recalibrate positions — they are image-specific.

## Feature store (single source of truth)

```html
<script type="application/json" data-fpan-features>
{ "crown": { "index": 3, "title": "…", "body": "…" }, … }
</script>
```

The detail panel, the numbered list and all sync behaviour derive from this object. Order is by `index`. The same five features also exist as real text in the numbered list — the image never carries meaning alone.

## Interaction behaviour

- Click, hover (hover-capable devices only), or focus a hotspot → panel crossfades to that feature; exactly one active state across hotspots + list.
- Arrow keys on a focused hotspot step through features and move focus with them.
- Panel prev/next buttons cycle; the numbered list rows activate the same state — on mobile the list is the primary interface.
- Feature body text in the list is visible on the active row only (accordion pattern); the panel always shows the active feature in full.
- Pulsing rings are disabled under `prefers-reduced-motion` (static rings remain).

## Data pattern & cart hook

Product facts live in `[data-fpan-product]` (`{ id, title, price, currency, tagline }`). ATC dispatches cancelable **`fp:add-to-cart`** on the root, `detail { productId, variantId, quantity, component }` — full contract in component 01's README. Never simulates a transaction.

## Configuration (CSS variables on `.fpan`)

`--fpan-bg, --fpan-surface, --fpan-ink, --fpan-ink-soft, --fpan-line, --fpan-accent, --fpan-accent-bright, --fpan-hotspot-size, --fpan-font-label, --fpan-font-body, --fpan-radius, --fpan-motion`

## Production replacement notes

- ⚠️ **Visible brand mark:** the demo photograph is a vintage-style watch whose dial carries a small third-party brand name ("ASTIN"). It is legible at large sizes. **Replace the photography before any production use** and recalibrate hotspot positions for the new image.
- All feature copy is `demo copy`-tagged invention for layout — replace with merchant specifications. Do not ship specifications you cannot substantiate.
- `[PLACEHOLDER: real review needed]`-class content was deliberately omitted from this component's purchase row; add merchant proof elements at integration time if they exist.

## Accessibility notes

- Hotspots are real `<button>`s with numbered visually-hidden labels and `aria-expanded` state.
- Panel updates inside an `aria-live` region without moving focus.
- The feature list is semantic (`ol`) and fully keyboard operable.
- Hero is eager-loaded with reserved aspect-ratio space; meaningful alt text.

## Provenance

- Photography: Pexels — Tima Miroshnichenko, photo 8327544 (pexels.com licence). Depicted product design/branding may carry third-party rights — replace before production.
- Fonts: Saira Condensed + Archivo (SIL OFL 1.1 — licenses in `assets/fonts/`).
