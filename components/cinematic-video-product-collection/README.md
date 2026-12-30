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
<link rel="stylesheet" href="components/05-cinematic-video-collection/style.css">
<!-- paste the fc-video section here -->
<script src="components/05-cinematic-video-collection/script.js" defer></script>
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
- Useful custom properties include `--fc-video-ratio-desktop`, `--fc-video-ratio-mobile`, `--fc-accent-color`, `--fc-heading-size` and `--fc-animation-duration`.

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
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Product links are ordinary anchors and remain functional when JavaScript is disabled.
- The static demonstration does not emit Product structured data. In a Shopify theme, structured data should come from accurate Shopify product/theme data.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned product photography for production.

## Asset and font provenance

The demonstration media uses locally stored Pexels photos/videos and locally bundled SIL Open Font License fonts. See the project-level `docs/asset-provenance.md` for source URLs, license notes and processing details. Font license texts are included beside the font files.

## Independence and isolation

The component is self-contained. Copy `index.html`, `style.css`, `script.js` and `assets/` together. The stylesheet uses component-scoped class names and the script stores instance state in closures; no shared runtime, CSS framework or JavaScript dependency is required. Multiple instances may exist on one page provided each is a separate root element.
