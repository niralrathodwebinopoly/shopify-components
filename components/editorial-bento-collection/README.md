# FC-01 — Editorial Bento Collection

A luxury-fashion Featured Collection component arranged as an asymmetric editorial bento flatplan. It uses one dominant lifestyle image, varied product tile sizes, one negative-space editorial tile and a restrained animated collection link.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-bento">` component.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free reveal and integration-event enhancement.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/01-editorial-bento/style.css">
<!-- paste the fc-bento section here -->
<script src="components/01-editorial-bento/script.js" defer></script>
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
- Layout is CSS-driven. Useful custom properties include `--fc-background`, `--fc-text-color`, `--fc-accent-color`, `--fc-heading-size`, `--fc-section-padding`, `--fc-grid-gap`, `--fc-image-ratio` and `--fc-animation-duration`.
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
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The demonstration media uses locally stored Pexels photos and locally bundled SIL Open Font License fonts. See the project-level `docs/asset-provenance.md` for source URLs, license notes and processing details. Font license texts are included beside the font files.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
