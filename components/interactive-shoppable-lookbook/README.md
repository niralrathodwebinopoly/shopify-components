# FC-04 — Interactive Shoppable Lookbook

A contemporary-interior Featured Collection component combining a large room scene, numbered hotspots, an always-present product index and an enhanced floating product preview panel.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-lookbook">` component.
- `style.css` — scoped scene, hotspot, card, panel and responsive styles.
- `script.js` — dependency-free hotspot/panel enhancement.
- `assets/` — local scene/product imagery and font license files.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/04-shoppable-lookbook/style.css">
<!-- paste the fc-lookbook section here -->
<script src="components/04-shoppable-lookbook/script.js" defer></script>
```

## Hotspot model

Hotspots are real product links positioned with per-hotspot custom properties such as `--fc-hotspot-x` and `--fc-hotspot-y`. Percentages are relative to the scene media box. Keep coordinates inside the visible object area and test mobile/desktop crops after replacing the image.

The product index is not a hidden fallback; it remains visible as a parallel access path. Each card has a distinct **Locate in scene** control so card selection does not conflict with the product CTA.

## Behavior

- Without JavaScript, hotspot links navigate directly to product URLs.
- With JavaScript, hotspot activation opens the preview panel instead of navigating immediately.
- The product CTA inside the panel remains a real link.
- Escape closes the panel and returns focus to the invoking control where possible.
- Mobile uses an inline panel below the scene rather than a clipped floating overlay.

## Configuration

- `data-fc-animations="on|off"` controls hotspot pulse/panel motion.
- Useful custom properties include `--fc-hotspot-size`, `--fc-panel-width`, `--fc-card-radius`, `--fc-accent-color` and `--fc-animation-duration`.

## Events

- `fc:component-ready` after enhancement.
- `fc:lookbook-hotspot-change` when the active hotspot/product changes.
- `fc:product-cta` before product-link navigation; cancelable by the host.

## Accessibility and fallbacks

- Hotspots expose readable product names, not color-only meaning.
- Numbers plus shape/state distinguish active hotspots.
- The product list remains fully available without JavaScript.
- Panel markup is generated only by the enhancement and is not required for baseline access.

## Production replacement notes

- Replace demonstration product names, descriptions, prices, image assets, collection URLs and product URLs with real merchant content.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The demonstration media uses locally stored Pexels photos and locally bundled SIL Open Font License fonts. See the project-level `docs/asset-provenance.md` for source URLs, license notes and processing details. Font license texts are included beside the font files.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
