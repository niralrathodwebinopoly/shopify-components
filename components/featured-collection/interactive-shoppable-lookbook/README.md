# FC-04 — Interactive Shoppable Lookbook

A contemporary-interior Featured Collection component combining a large room scene, numbered hotspots, an always-present product index and an enhanced floating product preview panel.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-lookbook">` component.
- `style.css` — scoped scene, hotspot, card, panel and responsive styles.
- `script.js` — dependency-free hotspot/panel enhancement.
- `assets/` — local scene/product imagery, fonts and font license files.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/featured-collection/interactive-shoppable-lookbook/style.css">
<!-- paste the fc-lookbook section here -->
<script src="components/featured-collection/interactive-shoppable-lookbook/script.js" defer></script>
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

- `data-fc-animations="on|off"` controls smooth locate scrolling. Hotspot state changes are intentionally restrained and do not rely on persistent pulse animation.
- Useful custom properties include `--fc-lookbook-canvas`, `--fc-lookbook-surface`, `--fc-lookbook-ink`, `--fc-lookbook-accent` and `--fc-lookbook-focus`.

## Events

- `fc:component-ready` after enhancement.
- `fc:lookbook-hotspot-change` when the active hotspot/product changes.
- `fc:product-cta` before product-link navigation; cancelable by the host.

## Accessibility and fallbacks

- Hotspots expose readable product names, not color-only meaning.
- Numbers plus shape/state distinguish active hotspots.
- The product list remains fully available without JavaScript.
- Panel content is populated only by the enhancement and is not required for baseline access.

## Production replacement notes

- Replace demonstration product names, descriptions, prices, image assets, collection URLs and product URLs with real merchant content.
- The shipped static composition is curated around its demonstrated item count; the lookbook also uses hand-positioned hotspots. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized/transcoded for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Marcellus from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `interior-scene-*` — [Interior of modern living room with sofa and coffee table](https://www.pexels.com/photo/interior-of-modern-living-room-with-sofa-and-coffee-table-7512039/) by Max Vakhtbovych.
- `product-sofa-*`, `product-coffee-tables-*`, `product-pendant-lights-*` and `product-cushions-*` — manual crops from the same Max Vakhtbovych room photograph, keeping the lookbook visually coherent and avoiding extra source-media payload.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
