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
<link rel="stylesheet" href="components/02-immersive-3d-carousel/style.css">
<!-- paste the fc-3d section here -->
<script src="components/02-immersive-3d-carousel/script.js" defer></script>
```

## Interaction model

- Native horizontal scrolling and scroll snap are the baseline.
- Previous/next buttons and progress markers move the native scroll position.
- Left/right arrow keys move within the track after enhancement.
- Touch and pointer scrolling use the browser's native behavior; there is no scroll hijacking.
- The carousel does not auto-rotate.
- Inactive controls are managed only after JavaScript enhancement. Without JavaScript every product remains reachable in the native track.

## Configuration

- `data-fc-visible-count="3|5"` controls the spatial presentation density.
- `data-fc-animations="on|off"` controls 3D/reveal motion.
- Useful custom properties include `--fc-slide-width`, `--fc-track-gap`, `--fc-perspective`, `--fc-depth-amount`, `--fc-rotation-amount`, `--fc-adjacent-opacity` and `--fc-stage-radius`.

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
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The demonstration media uses locally stored Pexels photos and locally bundled SIL Open Font License fonts. See the project-level `docs/asset-provenance.md` for source URLs, license notes and processing details. Font license texts are included beside the font files.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
