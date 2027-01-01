# CL-05 — Floating Category Gallery

A beauty/skincare Collection List component arranged as a compact horizontal gallery of floating shaped objects. Circular, rounded and sculptural image shapes rest at staggered heights with a gentle idle float, grounded by soft floor shadows. Column counts and shapes are configurable.

## Files

- `index.html` — standalone preview containing the reusable component section.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free progressive enhancement (motion enable only).
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/collection-list/05-floating-category-gallery/style.css">
<!-- paste the clg section here -->
<script src="components/collection-list/05-floating-category-gallery/script.js" defer></script>
```

## Category data pattern

Each item is a real anchor containing:

- a shaped image frame (`clg__frame`) with the category photograph;
- `clg__name` and `clg__note` text below — consistent across every item.

Shape is chosen per item with `data-clg-shape="circle|rounded|sculptural|sculptural-alt"`.

## Configuration

- `data-clg-float="on|off"` toggles the idle floating motion. It is also fully disabled for reduced-motion users.
- `--clg-cols-mobile` / `--clg-cols-desktop` item columns per breakpoint.
- `--clg-object-size` shape diameter; `--clg-radius-circle/rounded/sculptural/sculptural-alt` shape geometry; `--clg-float-distance`/`--clg-float-speed` idle motion.
- The staggered resting heights come from `nth-child` padding; adjust or remove freely.

## Events

- `clg:ready` after enhancement.

Integration hook only — no commerce behavior.

## Accessibility and fallbacks

- Items are real anchors and navigate without JavaScript.
- The float animation never starts without the enhancement class and is fully disabled under reduced motion — no vestibular risk.
- Focus styles are visible; links are full-item sized targets.
- Shape clipping uses border-radius only, so images remain fully visible in their frames.

## Production replacement notes

- Replace demonstration category names, descriptions, image assets, collection URLs and copy with real merchant content.
- The shipped static composition is curated around its demonstrated item count. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Category links are ordinary anchors and remain functional when JavaScript is disabled.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Marcellus from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `cat-skincare-*` — [Luxury Face Cream on White Studio Background](https://www.pexels.com/photo/luxury-face-cream-on-white-studio-background-5911997/) by Misolo Cosmetic.
- `cat-serums-*` — [Close-up of Squalane Serum Dropper in Amber Bottle](https://www.pexels.com/photo/close-up-of-squalane-serum-dropper-in-amber-bottle-30229015/) by Ani Coloca.
- `cat-masks-*` — [Cosmetic Jars with Cream](https://www.pexels.com/photo/cosmetic-jars-with-cream-5911994/) by Misolo Cosmetic.
- `cat-body-*` — [A Close-Up Shot of a Cream in a Glass Container](https://www.pexels.com/photo/a-close-up-shot-of-a-cream-in-a-glass-container-6682948/) by Tara Winstead.
- `cat-makeup-*` — [Close-Up Photography of Red Lipstick on Desk](https://www.pexels.com/photo/close-up-photography-of-red-lipstick-on-desk-850801/) by Valeria Boltneva.
