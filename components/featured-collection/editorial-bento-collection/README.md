# FC-01 — Editorial Bento Collection

A luxury-fashion Featured Collection component arranged as a compact asymmetric editorial commerce grid. It uses one dominant lifestyle image, varied product tile sizes, static color/variation cues, one negative-space editorial tile and clear product-link affordances.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-bento">` component.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free reveal and integration-event enhancement.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/featured-collection/editorial-bento-collection/style.css">
<!-- paste the fc-bento section here -->
<script src="components/featured-collection/editorial-bento-collection/script.js" defer></script>
```

## Product data pattern

Each product uses:

- `data-fc-product` on the article;
- `data-product-id` for integration identity;
- `data-availability` for available/sold-out state;
- `data-fc-product-link` on the real product anchor;
- `data-fc-product-image`, `data-fc-product-name`, `data-fc-product-price` for primary facts;
- optional `data-fc-product-compare` and `data-fc-product-badge`.

Keep product facts in one canonical place. Do not duplicate a different price or product name in hidden markup.

## Configuration

- `data-fc-animations="on|off"` controls JavaScript reveal behavior.
- Layout is CSS-driven. Useful custom properties include `--fc-bento-canvas`, `--fc-bento-surface`, `--fc-bento-ink`, `--fc-bento-accent`, `--fc-bento-radius`, `--fc-bento-composition-h` and `--fc-bento-grid-gap`.
- Static swatch lists are visual variation cues only. They are not variant selectors and do not claim inventory.
- The mobile composition is intentionally a vertical editorial sequence. Do not force the desktop grid geometry at small widths.

## Events

- `fc:component-ready` after enhancement.
- `fc:product-select` when a product receives deliberate selection intent.
- `fc:product-cta` before product-link navigation. It is cancelable for host-page integration.

These are integration hooks only. They do not implement cart behavior.

## Accessibility and fallbacks

- Product links are real anchors.
- Content remains visible without JavaScript.
- Reduced-motion users receive static content.
- Focus styles are visible and product tiles are reachable in DOM order.
- The decorative editorial tile is not a product and does not announce product facts.

## Production replacement notes

- Replace demonstration product names, descriptions, prices, image assets, collection URLs and product URLs with real merchant content.
- The shipped static composition is curated around its demonstrated item count. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized/transcoded for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Bodoni Moda from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `hero-coat-*` — [Fashion Model in Stylish Trench Coat Portrait](https://www.pexels.com/photo/fashion-model-in-stylish-trench-coat-portrait-33772511/) by Waldir Évora.
- `product-coat-*` — [Model Posing in Coat](https://www.pexels.com/photo/model-posing-in-coat-4456715/) by Nataliya Vaitkevich.
- `product-boots-*` — [Black leather ankle boots on a white box](https://www.pexels.com/photo/a-pair-of-black-leather-ankle-boots-on-a-white-box-27256450/) by José Martin Segura Benites.
- `product-bag-*` — [Black Elegant Leather Handbag Against White Background](https://www.pexels.com/photo/black-elegant-leather-handbag-against-white-background-26736140/) by José Martin Segura Benites.
- `product-flatlay-*` — [Leather Purse and Shoes](https://www.pexels.com/photo/leather-purse-and-shoes-27174552/) by José Martin Segura Benites.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
