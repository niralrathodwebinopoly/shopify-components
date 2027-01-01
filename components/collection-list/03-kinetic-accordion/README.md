# CL-03 — Kinetic Accordion Categories

A homeware Collection List component built as a kinetic expanding accordion. Panels grow with smooth width transitions on desktop and height transitions on mobile; the total accordion dimensions stay constant while switching, so expansion never shifts the surrounding page. Collapsed panels show overlay typography on dimmed photography.

## Files

- `index.html` — standalone preview containing the reusable component section.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free activation engine.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/collection-list/03-kinetic-accordion/style.css">
<!-- paste the cla section here -->
<script src="components/collection-list/03-kinetic-accordion/script.js" defer></script>
```

## Category data pattern

Each panel contains:

- a real collection anchor (`cla__hit`) covering the panel;
- a content overlay with index, category name, note and a second real `Explore` anchor.

Both anchors point to the same collection — one destination per category, no hidden contradictory markup.

## Configuration

- `data-cla-hover="on|off"` controls hover-driven expansion on fine pointers.
- `--cla-active-grow` expansion ratio; `--cla-speed` width/height transition speed; `--cla-content-delay` content reveal delay.
- `--cla-height-mobile` / `--cla-height-desktop` total accordion heights. These stay constant while panels switch — this is the layout-shift prevention mechanism. Keep totals fixed when theming.
- Vertical label text on desktop uses `writing-mode`; adjust padding if replacing fonts.

## Events

- `cla:ready` after enhancement.
- `cla:change` when the active panel changes, with `index` and `source` (`hover`, `click`, `focus`).

Integration hooks only — no commerce behavior.

## Accessibility and fallbacks

- Every panel is a real anchor and navigates without JavaScript.
- Desktop mouse: hover expands, click navigates. Touch: first tap expands, second tap navigates. Keyboard: focus expands, Enter navigates.
- Inactive panel content uses `visibility: hidden`, removing it from the tab order; only the active panel's CTA is reachable.
- Focus styles are visible; hit anchors cover the whole panel for large touch targets.
- Reduced-motion users get instant state switches.

## Production replacement notes

- Replace demonstration category names, descriptions, image assets, collection URLs and copy with real merchant content.
- The shipped static composition is curated around its demonstrated item count. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Category links are ordinary anchors and remain functional when JavaScript is disabled.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Saira Condensed from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `cat-living-*` — [Houseplants by the Window and next to an Armchair in a Room](https://www.pexels.com/photo/houseplants-by-the-window-and-next-to-an-armchair-in-a-room-16269026/) by Beyzaa.
- `cat-dining-*` — [Modern dining room interior with furniture at home](https://www.pexels.com/photo/modern-dining-room-interior-with-furniture-at-home-6436755/) by Max Vakhtbovych.
- `cat-bedroom-*` — [Minimalist White Bedroom Interior Design](https://www.pexels.com/photo/minimalist-white-bedroom-interior-design-28536695/) by Aljona Ovtšinnikova.
- `cat-lighting-*` — [Warm Pendant Lights in Modern Interior Design](https://www.pexels.com/photo/warm-pendant-lights-in-modern-interior-design-41748402/) by Alef Morais.
- `cat-decor-*` — [Elegant Minimalist Ceramic Vases on Display](https://www.pexels.com/photo/elegant-minimalist-ceramic-vases-on-display-31493660/) by Raymond Petrik.
