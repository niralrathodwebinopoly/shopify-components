# 04 — Dynamic Product Configurator

Variant-driven purchasing interface: colour swatches and size buttons resolving against a single product record, dynamic per-colour image switching with crossfade, variant price/compare-at/availability states, quantity stepper and the documented cart hook.

## Files

```
index.html   — markup + canonical demo product record (JSON in <script>)
style.css    — scoped styles, tokens as CSS variables
script.js    — variant engine, image switching, cart hook (multi-instance safe)
assets/
  images/    — responsive WebP + JPEG variants per colourway
  fonts/     — self-hosted WOFF2 + OFL licenses
preview.webp — gallery thumbnail
```

## Data pattern (single source of truth)

Everything rendered — price, compare-at, "save" chip, availability, sold-out states, imagery — derives from `[data-fpcf-product]`:

```
options.color[]  → swatches (value, label, swatch hex)
options.size[]   → size buttons
variants[]       → { id, color, size, price, compareAt, available, image }
images{}         → per-colour { src, srcset, alt }
```

The demo record intentionally includes real merchandising states to prove they render honestly:

- `como-brown-standard` has a compare-at price → strikethrough + save chip appear.
- `como-brown-large` is **sold out** → size button struck through, availability line turns red, ATC disables and reads "Sold out" — availability is never hidden.

Availability lines are labelled demo states; wire them to real inventory at integration time.

## Image switching truth

Per-colour photography is genuinely consistent: both shots come from one studio session (same model, pose, lighting). Switching colour crossfades a dual-layer stage without layout shift. The decorative both-colourways figure is hidden on compact layouts.

⚠️ **Retouch disclosure:** the source photographs carried a legible embossed third-party brand plate on the bag body. It has been retouched out of the demo assets (local clone-blend). This is disclosed per the project's provenance rules — **replace all photography with owned merchant images before production**; do not rely on retouched stock. The small both-colourways figure retains its original unretouched plate at illegible size.

## Integration hooks

ATC dispatches cancelable **`fp:add-to-cart`** on `[data-fpcf-root]` with `detail { productId, variantId, color, size, quantity, component }`. Full contract in component 01's README — host prevents default and owns the cart UX; unhandled demo state is neutral and never claims success.

Shopify binding: hydrate the same record from `/products/<handle>.js`; map `variant.id/price/compare_at_price/available` and the media per colour onto the same shape.

## Configuration (CSS variables on `.fpcf`)

`--fpcf-bg, --fpcf-surface, --fpcf-ink, --fpcf-ink-soft, --fpcf-line, --fpcf-accent, --fpcf-accent-deep, --fpcf-error, --fpcf-sale, --fpcf-font-display, --fpcf-font-body, --fpcf-radius, --fpcf-motion`

## Accessibility & resilience

- Swatches/sizes are `role="radio"` in `radiogroup`s; states exposed via `aria-checked` and explicit `aria-label`s ("— sold out"); never by colour alone.
- Price region is `aria-live`; quantity output is `aria-live`.
- Panel is sticky on desktop; mobile layout is single-column with the stage first.
- Reduced motion: crossfade/instant transitions disabled.
- Long/short copy, missing compare-at, and 2-or-more options are all data-driven — add a third colour to the record and everything (swatches, imagery, variants) follows.

## Production replacement notes

- `[PLACEHOLDER: …]` doubt cluster items and `demo copy`-tagged size guidance must be replaced with merchant facts.
- Verify swatch hexes against real product colours at integration.

## Provenance

- Photography: Pexels — José Martin Segura Benites, photos 27046143–27046145 (pexels.com licence). Retouched as disclosed above. Depicted designs may carry third-party rights — replace before production.
- Fonts: Marcellus + Archivo (SIL OFL 1.1 — licenses in `assets/fonts/`).
