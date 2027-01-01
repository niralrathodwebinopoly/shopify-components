# 01 — Luxury Product Spotlight

Premium editorial featured-product spotlight: asymmetric media/purchase layout, hover-zoom product imagery, thumbnail gallery, colour/size variant selection, quantity stepper and a documented add-to-cart integration hook.

## Files

```
index.html   — markup + canonical demo product record (JSON in <script>)
style.css    — scoped styles, all design tokens as CSS variables
script.js    — variant engine, zoom, gallery, cart hook (multi-instance safe)
assets/
  images/    — responsive WebP + JPEG variants
  fonts/     — self-hosted WOFF2 + OFL licenses
preview.webp — gallery thumbnail
```

## Reuse

Copy the whole folder anywhere. Everything is referenced relatively; there are no external requests. Multiple instances on one page are supported — the script scopes per `[data-fplx-root]` and never uses global singletons.

## Data pattern (single source of truth)

All rendered facts — title, description, prices, option availability — derive from **one** product record inside `index.html`:

```html
<script type="application/json" data-fplx-product>{ ... }</script>
```

Shape: `{ id, title, vendor, price, compareAtPrice, currency, description, options: { color[], size[] }, variants[], mediaNote }`. Each variant carries `id, color, size, price, available`. Size buttons show sold-out states per selected colour; the price and ATC state always reflect the resolved variant. Never hard-code prices or facts into markup — edit the record.

### Shopify binding sketch

At integration time, render the same JSON from Liquid (`product | json` shape mapped onto this record) or hydrate it from `fetch('/products/<handle>.js')`. Map `variant.id`, `variant.price`, `variant.available` and `option` values onto the same fields; no other code needs to change.

## Integration hooks (contract)

Add-to-cart **never simulates a transaction**. On submit the component dispatches:

```
event:  'fp:add-to-cart'   (bubbles: true, cancelable: true)
target: the component root element ([data-fplx-root])
detail: { productId, variantId, color, size, quantity, component }
```

- **Host handles it:** call `event.preventDefault()` in your listener. The component then shows *nothing* — your platform owns the entire cart UX (ajax add, drawer, toast).
- **Unhandled (demo):** the button switches to a neutral *"Integration hook"* state for ~2.6 s with an explanatory note, then resets. It never claims success and never says anything was added.

## Media behaviour

- Hover-zoom is pointer-driven pan-zoom (transform-origin follows the cursor) at `--fplx-zoom-scale` — mouse/fine pointers only; touch devices keep natural scrolling (the hint pill hides via `@media (hover: none)`).
- Thumbnails swap the main image with a short crossfade; `aria-pressed` tracks the active thumb.
- ⚠️ **Colourway imagery truth:** demo photography covers *Noir only*. Selecting *Espresso* surfaces the record's `mediaNote` warning instead of pretending the images change. Production: add per-colour media and extend the record.

## Configuration (CSS variables on `.fplx`)

`--fplx-bg, --fplx-surface, --fplx-ink, --fplx-ink-soft, --fplx-line, --fplx-accent, --fplx-accent-ink, --fplx-error, --fplx-font-display, --fplx-font-body, --fplx-radius, --fplx-zoom-scale, --fplx-motion`

## Accessibility & fallbacks

- Colour/size are `role="radio"` buttons inside `radiogroup`s with `aria-checked`; sold-out states are exposed in `aria-label`s and never by colour alone (strikethrough + label).
- Quantity stepper buttons are 44×44+; the quantity is an `aria-live` `<output>`.
- Price updates inside an `aria-live` region.
- Visible focus styles throughout; keyboard operability for every control.
- Reduced motion: zoom/crossfade transitions are disabled via `prefers-reduced-motion`.
- The main image is eager/`fetchpriority="high"`; thumbs lazy; space reserved via aspect-ratio (no CLS).
- Without JS the page still shows the main image, price and copy — selectors don't render (enhancement-only by design; the integration layer owns the real form).

## Production replacement notes

- `[PLACEHOLDER: …]` strings in the doubt cluster (delivery, returns) and `[PLACEHOLDER: real review needed]` must be replaced with merchant facts — never invent them.
- Copy marked `demo copy` is illustrative only.
- Replace all photography with owned merchant images.

## Provenance

- Photography: Pexels — José Martin Segura Benites, photos 26736140–26736144 (pexels.com licence; free for commercial use, no attribution required). Depicted products/designs may carry third-party rights; replace before production.
- Fonts: Bodoni Moda + Archivo (SIL Open Font License 1.1 — license files in `assets/fonts/`).
