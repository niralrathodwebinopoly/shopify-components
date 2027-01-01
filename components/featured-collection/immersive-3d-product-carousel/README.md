# FC-02 — Immersive 3D Product Carousel

A premium-fragrance Featured Collection carousel. The baseline is a native horizontal scroll-snap track; JavaScript enhances scroll position into a restrained 3D spatial stage.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-3d">` component.
- `style.css` — scoped carousel, 3D, focus, reduced-motion and responsive styles.
- `script.js` — dependency-free carousel enhancement.
- `assets/` — local product imagery, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/featured-collection/immersive-3d-product-carousel/style.css">
<!-- paste the fc-3d section here -->
<script src="components/featured-collection/immersive-3d-product-carousel/script.js" defer></script>
```

## Interaction model

- Native horizontal scrolling and scroll snap are the baseline.
- Previous/next buttons and progress markers move the native scroll position.
- Left/right arrow keys move within the track after enhancement.
- Touch and pointer scrolling use the browser's native behavior; there is no scroll hijacking.
- The carousel does not auto-rotate.
- Active-slide product links and finish selectors remain keyboard-reachable; inactive-slide controls are removed from the Tab order until their slide becomes active. Without JavaScript every product link remains reachable in the native track, while enhancement-only controls stay hidden.

## Configuration

- `data-fc-visible-count="3|5"` controls desktop presentation density by changing slide width; `3` creates a wider, more editorial rail and `5` creates the denser default rail.
- `data-fc-animations="on|off"` controls 3D spatial motion.
- Useful custom properties include `--fc-3d-canvas`, `--fc-3d-panel`, `--fc-3d-ink`, `--fc-3d-accent`, `--fc-3d-radius`, `--fc-depth-amount` and `--fc-rotation-amount`.

## Swatches

Swatches are real buttons with text-accessible names. They are demonstration variant selectors only; they do not claim inventory or implement cart behavior. Replace them with real variant data in production.

## Events

- `fc:component-ready` after enhancement.
- `fc:product-select` when the active product changes.
- `fc:product-cta` before product-link navigation; cancelable by the host.

## Accessibility and fallbacks

- The carousel region is labelled and uses `aria-roledescription="carousel"`.
- Slides expose group semantics and position text.
- Active slide changes are announced in a polite live region.
- Reduced-motion users receive a flat scroll-snap carousel.
- No automatic rotation is used.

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

- `fragrance-amber-*` — [A Perfume Bottle with an Empty Label](https://www.pexels.com/photo/a-perfume-bottle-with-an-empty-label-15574229/) by Aziz Hasan AY.
- `fragrance-floral-*` — [Perfume Bottle on a White Surface Surrounded by Dried Flowers](https://www.pexels.com/photo/perfume-bottle-on-a-white-surface-surrounded-by-dried-flowers-7796498/) by Alesia Kozik.
- `fragrance-mineral-*` — [Close-Up Shot of a Perfume Bottle on the Sand](https://www.pexels.com/photo/close-up-shot-of-a-perfume-bottle-on-the-sand-8361545/) by kaboompics.
- `fragrance-rose-*` — [Vial of Perfume](https://www.pexels.com/photo/vial-of-perfume-16266295/) by Alex Lo.
- `fragrance-noir-*` — [Photo Of Perfume](https://www.pexels.com/photo/photo-of-perfume-3059609/) by R F.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
