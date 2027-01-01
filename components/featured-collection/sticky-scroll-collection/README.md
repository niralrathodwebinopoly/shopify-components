# FC-03 — Sticky Scroll Collection

A premium furniture/homeware Featured Collection component using a natural document scroll, a sticky lifestyle-media column and editorial product rows.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-sticky">` component.
- `style.css` — scoped sticky, responsive, media-crossfade and product-row styles.
- `script.js` — dependency-free reveal and reading-line media synchronization enhancement.
- `assets/` — local room/product imagery, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/featured-collection/sticky-scroll-collection/style.css">
<!-- paste the fc-sticky section here -->
<script src="components/featured-collection/sticky-scroll-collection/script.js" defer></script>
```

## Behavior

- CSS `position: sticky` performs stickiness; JavaScript does not simulate scrolling.
- The sticky media naturally stops at the component boundary.
- Product rows use the normal document flow in a compact editorial buying-guide rhythm.
- IntersectionObserver reveals rows. Scroll position, product hover and keyboard focus synchronize the active lifestyle scene; the scene is orientation media rather than a required access path.
- No nested scroll container or scroll hijacking is used.

## Configuration

- `data-fc-media-position="left|right"` controls desktop media placement.
- `data-fc-animations="on|off"` controls reveal/crossfade enhancement.
- Useful custom properties include `--fc-sticky-canvas`, `--fc-sticky-surface`, `--fc-sticky-ink`, `--fc-sticky-accent`, `--fc-sticky-line` and `--fc-sticky-radius`.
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
- The enhancement reads the items present in the markup, but empty collections, missing images, very long merchant content and extreme item counts still need integration-time fallback rendering and testing.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized/transcoded for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Marcellus from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `lifestyle-sunlit-*` — [Sunlit Interior with Wooden Chair and Table](https://www.pexels.com/photo/sunlit-interior-with-wooden-chair-and-table-29222397/) by Alexander Mass.
- `lifestyle-reading-*` — [A Lighted Floor Lamp in a Room](https://www.pexels.com/photo/a-lighted-floor-lamp-in-a-room-12155601/) by Sami Aksu.
- `lifestyle-lamp-*` — [Cozy Minimalist Room with Floor Lamp Lighting](https://www.pexels.com/photo/cozy-minimalist-room-with-floor-lamp-lighting-32684360/) by Zafer Erdoğan.
- `product-chair-*` — [A Wooden Chair in a Light Interior](https://www.pexels.com/photo/a-wooden-chair-in-a-light-interior-7193627/) by kaboompics.
- `product-side-table-*` — [White Ceramic Vase with Flowers on Wooden Round Table](https://www.pexels.com/photo/white-ceramic-vase-with-flowers-on-wooden-round-table-7218824/) by Thirdman.
- `product-table-lamp-*` — [Brown Wooden Table With Lamp Shade](https://www.pexels.com/photo/brown-wooden-table-with-lamp-shade-5598305/) by Anna Tarazevich.
- `product-vase-*` — [White Ceramic Vase on White Surface](https://www.pexels.com/photo/white-ceramic-vase-on-white-surface-8516708/) by Hanna Pad.
- `product-cushion-*` — [Close up of Soft Pillow](https://www.pexels.com/photo/close-up-of-soft-pillow-15758184/) by Marek Hrnčiarik.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
