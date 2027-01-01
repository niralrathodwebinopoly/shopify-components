# CL-04 — Editorial Interactive Category Index

A premium-activewear Collection List component led by typography. Large serif category rows synchronize with an image preview panel that crossfades as the shopper moves through the index, with an animated underline marking the active row. Preview position is configurable left or right.

## Files

- `index.html` — standalone preview containing the reusable component section.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free synchronization engine.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/collection-list/04-editorial-category-index/style.css">
<!-- paste the cli section here -->
<script src="components/collection-list/04-editorial-category-index/script.js" defer></script>
```

## Category data pattern

Each row is a real anchor carrying:

- `data-key` on `<li data-cli-row>` linking it to a preview image;
- the category name and descriptive note as real text.

Preview images use `data-cli-preview-img="<key>"`. Add or remove categories by duplicating a row and a matching preview image — no script changes needed beyond keys.

## Configuration

- `data-cli-position="right|left"` places the preview panel on either side on desktop.
- `data-cli-tap="preview-first|direct"` controls touch behavior: first tap previews then second tap navigates, or taps navigate immediately.
- `--cli-preview-width`, `--cli-preview-ratio`, `--cli-gap` control the composition; `--cli-speed` the crossfade and underline speed.
- Captions inside the preview are decorative orientation aids; the index rows carry the real text.

## Events

- `cli:ready` after enhancement.
- `cli:change` when the synchronized category changes, with `key`, `index` and `source`.

Integration hooks only — no commerce behavior.

## Accessibility and fallbacks

- Rows are real anchors and navigate without JavaScript.
- The preview panel is decorative (`aria-hidden`, empty alt) — the index text carries all meaning.
- Keyboard focus on a row activates its preview; Enter navigates.
- The preview is sticky on desktop and stacks above the index on mobile.
- Reduced-motion users get instant crossfades.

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

- `cat-train-*` — [Fit Woman Posing with Dumbbells in Studio](https://www.pexels.com/photo/fit-woman-posing-with-dumbbells-in-studio-30500807/) by pedro furtado.
- `cat-run-*` — [Woman Jogging in Park at Sunrise](https://www.pexels.com/photo/woman-jogging-in-park-at-sunrise-16961403/) by Jan Walter Luigi.
- `cat-studio-*` — [Woman in sportswear doing yoga in studio](https://www.pexels.com/photo/woman-in-sportswear-doing-yoga-in-studio-6453876/) by Marta Wave.
- `cat-recover-*` — [A Woman Working Out](https://www.pexels.com/photo/a-woman-working-out-6516178/) by Polina Tankilevitch.
- `cat-outdoor-*` — [Morning Workout on Wooden Trail in Colombia](https://www.pexels.com/photo/morning-workout-on-wooden-trail-in-colombia-35865499/) by CRISTIAN CAMILO ESTRADA.
