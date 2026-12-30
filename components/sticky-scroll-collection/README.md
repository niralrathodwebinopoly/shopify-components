# FC-03 — Sticky Scroll Collection

A premium furniture/homeware Featured Collection component using a natural document scroll, a sticky lifestyle-media column and editorial product rows.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-sticky">` component.
- `style.css` — scoped sticky, responsive, media-crossfade and product-row styles.
- `script.js` — dependency-free IntersectionObserver enhancement.
- `assets/` — local room/product imagery, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/03-sticky-scroll-collection/style.css">
<!-- paste the fc-sticky section here -->
<script src="components/03-sticky-scroll-collection/script.js" defer></script>
```

## Behavior

- CSS `position: sticky` performs stickiness; JavaScript does not simulate scrolling.
- The sticky media naturally stops at the component boundary.
- Product rows use the normal document flow and are not repeated uniform cards.
- IntersectionObserver reveals rows and can crossfade synchronized lifestyle media.
- No nested scroll container or scroll hijacking is used.

## Configuration

- `data-fc-media-position="left|right"` controls desktop media placement.
- `data-fc-animations="on|off"` controls reveal/crossfade enhancement.
- Useful custom properties include `--fc-media-column-width`, `--fc-sticky-offset`, `--fc-grid-gap`, `--fc-image-ratio` and `--fc-animation-duration`.
- Mobile intentionally becomes a natural vertical sequence without sticky behavior.

## Events

- `fc:component-ready` after enhancement.
- `fc:product-select` when a row becomes active in the media synchronization enhancement.
- `fc:product-cta` before product-link navigation; cancelable by the host.

## Accessibility and fallbacks

- Products are semantic articles with real links.
- All rows and product facts are present without JavaScript.
- Reduced-motion users receive static media and rows.
- Missing optional descriptions or media should be removed from markup rather than left as empty shells.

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
