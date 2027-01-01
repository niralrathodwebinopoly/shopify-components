# 02 — Interactive 360° Product Showcase

Image-sequence 360° product viewer: pointer-drag and touch rotation with inertia, keyboard stepping, zoom, progressive frame loading, static no-JS fallback. **No Three.js, no runtime 3D library** — playback is a canvas image sequence, which is exactly how production 360 viewers work.

## Files

```
index.html   — markup + canonical demo product record (JSON in <script>)
style.css    — scoped styles, tokens as CSS variables
script.js    — rotation engine (multi-instance safe)
assets/
  frames/    — frame-XX-720w.webp/.jpg (24 frames) + frame-XX-480w.webp
  fonts/     — self-hosted WOFF2 + OFL licenses
preview.webp — gallery thumbnail
```

## ⚠️ Frame provenance — read before production use

**The demonstration sequence is an offline CGI turntable render, not photography.** It was generated with Blender 4.2 LTS (Eevee): a procedural stoneware vase with one loop handle, studio cyclorama lighting, 24 frames at 15° steps, 720×900. This is disclosed on the component itself (dashed note under the purchase form) and here, per the project's honesty rules.

Why: no appropriately-licensed, unbranded single-axis rotation footage could be sourced from free stock libraries after extensive searching (all clean turntable clips are paid stock; all free clips examined were either trademarked product designs, multi-axis tumbling, or static). Rather than faking rotation with 2D transforms, the component ships genuine multi-angle frames of one consistent object — rendered offline, which is also how most commercial 360 spins are produced in practice.

**Production replacement:** shoot or render a real sequence and drop it into `assets/frames/` using the same naming pattern:

```
frame-00-720w.webp … frame-23-720w.webp   (+ .jpg fallbacks)
```

Any frame count works — set `"frameCount"` in the product record. Photographic guidance: turntable, fixed camera, fixed lighting, 24–72 frames, consistent exposure, product centred in frame. Update or remove the on-component disclosure note (`"note"` in the record) once real photography is in place.

## Interaction behaviour

- **Drag/touch:** horizontal drag steps frames (~9 px/frame). Vertical scrolling stays natural (`touch-action: pan-y`).
- **Inertia:** fling velocity carries after release, decaying per frame — **disabled entirely under `prefers-reduced-motion`**.
- **Keyboard:** stage is focusable (`role="application"` with full instructions in `aria-label`); ←/→ step one frame, Home/End jump. Buttons duplicate step control for switch users.
- **Zoom:** toggle button (`aria-pressed`) magnifies ~2.1× toward the pointer position, clamped so no void shows.
- **Loading:** frame 0 loads eager; remaining frames prefetch progressively during idle time; neighbour frames of the current position are prioritised. A thin progress bar shows load state and fades out. The viewer is interactive from the first frame — it never locks.
- **No-JS:** the static first frame renders as a plain `<img>`; controls simply do nothing (the canvas layer never replaces the static image).

## Data pattern

One JSON record (`[data-fpro-product]`): `{ id, title, price, currency, description, frameCount, note }`. Price/copy derive from it. ATC dispatches cancelable **`fp:add-to-cart`** on the root with `detail { productId, variantId, quantity, component }` — identical contract to the other featured-product components; see component 01's README for the full hook specification.

## Configuration (CSS variables on `.fpro`)

`--fpro-bg, --fpro-stage-bg, --fpro-ink, --fpro-ink-soft, --fpro-line, --fpro-accent, --fpro-font-label, --fpro-font-body, --fpro-radius, --fpro-motion`

Engine constants at the top of `script.js`: `PX_PER_FRAME` (drag sensitivity), `INERTIA_FRICTION`, `ZOOM_SCALE`.

## Accessibility & performance

- Frame position announced in an `aria-live` status line (throttled to actual frame changes).
- All controls ≥44×44 px with visible focus.
- Canvas rendering at devicePixelRatio (capped 2×); frames are WebP with automatic JPEG fallback.
- Payload discipline: initial load is frame 0 + fonts + code (~90 KiB compressed); the full sequence (~1 MiB) streams progressively and is never a hard dependency.
- Reduced motion: no inertia, no nonessential transitions.

## Production replacement notes

- `[PLACEHOLDER: …]` doubt cluster and `demo`-tagged specs must be replaced with merchant facts.
- Update alt text on the static frame if the product changes.

## Provenance

- Frames: rendered locally for this project (Blender, Eevee) — no third-party assets. Replace with merchant photography/renders for production.
- Fonts: Saira Condensed + Archivo (SIL OFL 1.1 — licenses in `assets/fonts/`).
