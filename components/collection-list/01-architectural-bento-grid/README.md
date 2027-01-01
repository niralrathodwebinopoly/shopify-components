# CL-01 — Architectural Bento Grid

A luxury-fashion Collection List component arranged as a compact asymmetric architectural grid. One large featured category anchors mixed-shape supporting tiles; images reveal with a mask transition and every tile is an independent category link. The mobile layout is an intentionally redesigned editorial mosaic, not a shrunken desktop grid.

## Files

- `index.html` — standalone preview containing the reusable component section.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free mask-reveal enhancement.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/collection-list/01-architectural-bento-grid/style.css">
<!-- paste the clb section here -->
<script src="components/collection-list/01-architectural-bento-grid/script.js" defer></script>
```

## Category data pattern

Each category tile uses:

- `data-clb-tile-link` on the real collection anchor;
- `data-clb-tile-name` on the category name text;
- modifier classes `clb__tile--featured`, `clb__tile--tailoring`, etc. for composition placement.

Keep category facts in one canonical place. Do not duplicate a different category name in hidden markup.

## Configuration

- `data-clb-animations="on|off"` controls the JavaScript mask reveals.
- Useful custom properties: `--clb-canvas`, `--clb-ink`, `--clb-accent`, `--clb-radius`, `--clb-gap`, `--clb-ratio-featured`, `--clb-ratio-tall`, `--clb-row-lead`, `--clb-row-base` (desktop row heights in container-width units), `--clb-speed`, `--clb-reveal-speed`.
- Object-position per tile is tuned in CSS so cover-crops keep subjects honest; adjust per merchant imagery.
- The mobile mosaic rhythm comes from intentionally mixed aspect ratios. Do not force uniform tile heights at small widths.

## Events

- `clb:ready` after enhancement.

This is an integration hook only. It does not implement commerce behavior.

## Accessibility and fallbacks

- Category tiles are real anchors.
- All content is visible without JavaScript; mask reveals are enhancement-only.
- Reduced-motion users receive static content.
- Focus styles are visible; tiles are reachable in DOM order.
- Overlay text is real text with gradient scrims; the featured tile keeps its category label independent of image content.

## Production replacement notes

- Replace demonstration category names, descriptions, image assets, collection URLs and copy with real merchant content.
- The shipped static composition is curated around its demonstrated item count. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Category links are ordinary anchors and remain functional when JavaScript is disabled.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Bodoni Moda from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `cat-outerwear-*` — [Fashion Girl Walking at Doorway of Building](https://www.pexels.com/photo/fashion-girl-walking-at-doorway-of-building-6131199/) by Igor Kirillov.
- `cat-tailoring-*` — [Man in Black Suit Jacket and White Dress Shirt](https://www.pexels.com/photo/man-in-black-suit-jacket-and-white-dress-shirt-6764950/) by Tima Miroshnichenko.
- `cat-knitwear-*` — [Woman Wearing Sweater Posing in Shadow](https://www.pexels.com/photo/woman-wearing-sweater-posing-in-shadow-19119434/) by Levent Simsek.
- `cat-footwear-*` — [Leather Footwear on Black Background](https://www.pexels.com/photo/leather-footwear-on-black-background-25381178/) by Márcio Carvalho.
- `cat-accessories-*` — [Brown Leather Handbag in Hand of Woman](https://www.pexels.com/photo/the-leather-satchel-bag-is-made-from-a-brown-leather-27292673/) by Gül Işık.
