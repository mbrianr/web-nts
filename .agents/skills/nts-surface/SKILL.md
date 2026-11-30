---
name: nts-surface
description: How the nts app, the D and E surfaces and their captured media fit together, and how to re-record the stills and film. Use when changing the app UI, the spatial board direction, the dark landing direction or public/media/nts-*.
---

# nts surface

The product is **nts**, a note app. Two surfaces share one engine:

- `src/app/NtsApp.tsx` — the app itself. Full screen at `?app=1`, and embedded in
  the hero of direction D (`<NtsApp embedded />`). Native textareas, tags,
  pinned quote, `⌘K` palette with focus return, `N` for a new note.
- `src/variants/PageD.tsx` — the previous dark landing direction. Dark stage
  (`#09090A`), one lime accent (`#C9F24D`), grotesk display with a single serif
  italic word, live app window, pinned stills on scroll, full-bleed film.
- `src/variants/PageE.tsx` — the newest (default) direction. Not a page: a
  pannable/zoomable board of pinned notes. A fixed `@shadergradient/react`
  field, a vertical liquid-glass tool rail (`BoardDock`), a minimap
  (`BoardMap`), the real film (`BoardFilm`), the liquid-metal wordmark and an
  R3F note graph (`NoteOrbit`). Geometry and camera targets live in
  `src/variants/boardNodes.ts`. Glass/gradient are intentional here only.
- `src/styles/app.css`, `src/styles/d.css`, `src/styles/e.css` — scoped styles.
  D tokens live under `[data-variant='d']`, E under `[data-variant='e']`; the
  app under `.nts-app`.

## Media is evidence, not decoration

`public/media/nts-{escribir,carpetas,grafo,buscar}.png`, `nts-film.{mp4,jpg}`
come from the installed desktop app (`NTS.exe`, v1.3.0), driven over the Chrome
DevTools Protocol with the real account: markdown editor, nested folders, the
Brain Graph and a «lisboa» search. Never replace them with DOM mockups or stock
  footage. The film is a CDP screencast of about twelve seconds (11.96 s) — create a
  note, create a folder, then zoom out and drag the Brain Graph — encoded to
  1280×800 at 24 fps.

`scripts/record-app.mjs` records the in-page demo (`?app=1`) used by the earlier
directions. Keep the page's runtime label in sync with the actual duration.

## Direction E rules

- Keep the four sources honest: the gradient is shadergradient, the rail is the
  liquid-glass shader, the wordmark is the liquid-logo shader, the graph node
  is R3F. Do not replace them with CSS lookalikes.
- The glass samples an injected palette canvas. If you change E's backdrop,
  change `makeSnapshot()` in `BoardDock.tsx` too.
- **The camera is the layout.** Pan/zoom mutate `{x, y, k}` and the world is
  `translate3d(...) scale(k)` with origin `0 0`. Any new way of moving the
  camera must go through `screenTarget`/`flyTo` so the minimap, the dock and
  the visible node stay in sync.
- Keep `overflow: clip` on `.e-stage`. `hidden` lets the browser scroll the
  stage when a focusable element is off screen, which desyncs the camera from
  the minimap and the pointer math.
- Focusable elements live inside the world: `onFocusCapture` in the stage flies
  to the closest `[data-node-id]` when it is out of view. Keep that attribute on
  film/ticket nodes and on any new interactive node.
- The minimap is pointer-only chrome; every destination it reaches is also in
  the rail. Rail labels are sentence case.
- Mobile (≤860px) is eight full-height snap spaces with a dot pager; never
  reintroduce a long vertical scroll for E.
- Reduced motion: no shader animation (single frame), no orbit sway, no film
  playback (poster only), no sheet entrances; camera flights jump.

## Direction D rules

- One accent, large type only. No gradients, no blur, no card shadows except a
  single deep drop under the app window and film frame.
- Keyboard actions (`⌘K`, `N`) never animate. Scroll stills crossfade in 360 ms;
  the step rail changes opacity in 260 ms.
- The app window is interactive: never overlay it with a blocker.
- Under `prefers-reduced-motion`: hero lines static, marquee stopped, playhead
  hidden, film replaced by its poster.
- Every numeric claim on the page (5.819 notas, 266 carpetas, 6.822 enlaces,
  37 regiones, 16 s) must hold in the app data or in the recording.
