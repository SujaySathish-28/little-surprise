# A Little World Made Just for You ❤️

An emotional, fully animated 3D birthday website built as a five-page story. Each chapter is its own full-screen page — there is no scrolling. A floating gift opens into a candle-lit wish, a scrapbook of memories, a wax-sealed letter, and a night sky full of lanterns and fireworks.

Built with React 19, TypeScript, Vite, Tailwind CSS v4, Three.js / React Three Fiber, Framer Motion, and Lucide icons.

## The experience

1. **The Surprise** — a procedural 3D gift with reflections, ribbons, and a glowing reveal. **Open Your Surprise** lifts the lid, then moves on to the wish.
2. **The Wish** — a layered 3D birthday cake with wax candles and animated flames. **Blow Out the Candles** extinguishes them with smoke, receives the wish, and moves on to your story.
3. **Our Story** — a polaroid-style memory gallery fed by `src/assets/photos`. Use the arrows or the left/right keyboard keys, then continue by button.
4. **A Letter** — a wax-sealed envelope. **Open My Letter** breaks the seal and reveals the letter; the next button takes you to the stars.
5. **The Sky** — a night finale with a moon, shooting stars, floating lanterns, fireworks, and **Replay the Magic**.

Navigation links and dots jump between pages. Browser back/forward and deep links work through hash routes: `#/surprise`, `#/wish`, `#/story`, `#/letter`, `#/finale`. The ambient soundscape is off by default and can be toggled from the navbar.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL — usually `http://localhost:5173`.

Create a production build, type-check, and preview it:

```bash
npm run build
npm run lint
npm run preview
```

The deployable static site is written to `dist/`. It can be hosted on Vercel, Netlify, Cloudflare Pages, GitHub Pages, or any static file server.

> If you deploy under a sub-path (for example `username.github.io/birthday/`), set the Vite `base` option in `vite.config.ts` to that path and rebuild.

## Make it yours

### Name and copy

All copy lives in [`src/data/site.ts`](src/data/site.ts).

- `sister` — the name shown in the opening title. The last word is styled in italics, so `Birthday Girl` and a first name both work.
- `hero` — the opening eyebrow, greeting, intro, and gift button labels.
- `cake` — the wish chapter heading, post-blowout message, and hint text.
- `memories` — the gallery chapter title and intro.
- `memoryCards` — the per-photo `alt`, `eyebrow`, `caption`, and `note`.
- `letter` — envelope text, salutation, paragraphs, closing, signature, and button labels.
- `finale` — the closing message, replay label, and footer.
- `signature` — the handwritten sign-off at the end of the letter.
- `chapters` — navbar labels, if you rename a chapter.

You do not need to edit any component to change the birthday name or the letter.

### Photos

Drop your photos into [`src/assets/photos`](src/assets/photos) and they appear automatically on **Our Story**.

- Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif` (uppercase variants work too).
- Photos are sorted alphabetically. Name them `01.jpg`, `02.jpg`, … for a specific order.
- The first six photos use the captions in `memoryCards` in order. Add matching entries there if you want exact captions for more photos; extras otherwise get a generic caption and alt text.
- Delete the six Unsplash placeholders once your own photos are in place, but keep at least one image in the folder.
- Portrait photos around **4:5** look best. Compress to roughly **300–500 KB each** or less.
- The folder is imported at build time. Refresh the dev server after adding or removing files.

There is a short copy of these instructions in [`src/assets/photos/README.md`](src/assets/photos/README.md).

### Music

There are no external audio files. The ambient pad and chimes are synthesized in the browser with the Web Audio API in [`src/context/SoundContext.tsx`](src/context/SoundContext.tsx). Sound starts only after an explicit tap/click on the sound control and can be turned off again at any time.

### Colors and typography

The visual system is in [`src/index.css`](src/index.css) (Tailwind v4 CSS variables and custom page styles). Fonts are local Fontsource packages imported in `src/main.tsx`:

- Cormorant Garamond — display serif
- Manrope — sans serif
- Caveat — handwritten accents

## Accessibility & performance notes

- Every page fits one viewport (`100svh`/`100dvh`, no scrollbars) and the layout adapts down to **320×568** portrait, plus short landscape layouts for phones and small tablets. Short screens hide secondary copy and switch to compact side-by-side compositions so the primary action and artwork stay visible.
- All actions are real buttons with accessible names. The memory gallery also supports the left/right arrow keys.
- `prefers-reduced-motion` is respected: page transitions become near-instant, gift/candle navigation finishes sooner, decorative CSS animation stops, and 3D animation loops pause or reduce where supported.
- WebGL scenes render locally with no external models, textures, or audio downloads. A CSS fallback is shown if WebGL is unavailable.
- Device pixel ratio is capped per scene and photo assets are optimized/bundled at build time.
- Direct page loads start with the gift closed, candles lit, and the letter sealed; buttons still work independently on each page.

## QA checklist

Before sharing the link:

- Open every page at desktop, laptop, tablet, and phone widths and confirm nothing scrolls or clips.
- Open the gift and confirm it transitions to the wish after the reveal.
- Blow out the candles, check the smoke and post-wish message, and confirm the story appears.
- Move through every memory with the arrows and keyboard; confirm the counter and captions update.
- Read the letter, open the envelope with **Open My Letter**, check the full letter fits, then continue to the finale.
- Press **Replay the Magic** and confirm it returns to a closed gift, lit candles, and a sealed letter.
- Test browser back/forward and the navbar links/dots.
- Toggle sound on and off.
- Re-test with reduced motion enabled in your OS.
- Replace all placeholder photos and proofread every line in `site.ts`.
