# FC-05 — Cinematic Video Product Collection

A premium-sportswear Featured Collection component combining responsive silent HTML5 video with an asymmetric editorial product arrangement.

## Files

- `index.html` — standalone preview containing the reusable `<section class="fc-video">` component.
- `style.css` — scoped cinematic layout, responsive media and product styles.
- `script.js` — dependency-free responsive video activation and playback enhancement.
- `assets/` — local video encodes, poster/product imagery, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

```html
<link rel="stylesheet" href="components/featured-collection/cinematic-video-product-collection/style.css">
<!-- paste the fc-video section here -->
<script src="components/featured-collection/cinematic-video-product-collection/script.js" defer></script>
```

## Video behavior

- Native HTML5 video is used; there is no video framework.
- WebM is preferred and MP4 is included as fallback.
- Desktop and mobile encodes are separate local files.
- JavaScript activates the appropriate variant near the viewport so mobile does not intentionally download the desktop video.
- A responsive `<picture>` poster sits behind the transparent video element, so the correct poster is selected natively before playback.
- The demonstration footage is silent and decorative/contextual; no captions are required because there is no audio information.
- JavaScript pauses playback when the video leaves the viewport.
- If autoplay is blocked or reduced motion is preferred, the poster and visible play control remain available.
- Without JavaScript, native video controls remain present through the baseline markup.

## Configuration

- `data-fc-video-position="left|right"` controls desktop media placement.
- `data-fc-autoplay="true|false"` controls viewport autoplay.
- `data-fc-animations="on|off"` controls product reveals and also disables autoplay as a conservative motion preference.
- At 768–899 px the layout switches to a compact side-by-side tablet composition and uses the vertical/mobile encode; below that range the media stacks above the products.
- Useful custom properties include `--fc-video-canvas`, `--fc-video-surface`, `--fc-video-ink`, `--fc-video-accent` and `--fc-video-radius`. On tablet and desktop the media frame fills the height of the product column and media is cropped with `object-fit: cover`; test replacement footage for safe focal crops.

## Events

- `fc:component-ready` after enhancement.
- `fc:video-state-change` for playing, paused, blocked and error states.
- `fc:product-cta` before product-link navigation; cancelable by the host.

## Accessibility and fallbacks

- A visible custom play/pause control is supplied after enhancement.
- Native controls remain in the static baseline.
- Reduced-motion users receive a static poster/play state.
- Video playback is never required to access product names, prices or links.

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

Fonts: Archivo and Saira Condensed from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `sport-desktop.*`, `sport-mobile.*` and `video-poster-*` — [Side View of a Woman Running in Place](https://www.pexels.com/video/side-view-of-a-woman-running-in-place-10042798/) by Los Muertos Crew; trimmed, silenced, resized/cropped and encoded as local WebM/MP4 with extracted poster frames.
- `product-jacket-*` — [A Man Wearing a Black Jacket](https://www.pexels.com/photo/a-man-wearing-a-black-jacket-9286993/) by keen.
- `product-shoes-*` — [New white running shoes](https://www.pexels.com/photo/new-white-running-shoes-19537610/) by Ahimsa - OM.
- `product-leggings-*` — [Studio Shot of a Woman Wearing White Sneakers](https://www.pexels.com/photo/studio-shot-of-a-woman-wearing-white-sneakers-27008321/) by José Martin Segura Benites.
- `product-training-set-*` — [Model in Black Sportswear](https://www.pexels.com/photo/model-in-black-sportswear-16672979/) by Lloyd James.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
