# nts — web

Landing page for **nts**, a local-first note-taking app. The site also ships the
app itself as an interactive demo: the same editor, search, tags and keyboard
model, running in the browser.

The newest surface is direction **E**, a pannable board of pinned captures;
direction **D** is the dark stage with the live app window; **A**, **B** and
**C** are earlier art-direction prototypes kept behind the dev picker.

## Run

```sh
bun install
bun run dev        # http://127.0.0.1:5173/?v=e
bun run build      # tsc + vite build into dist/
bun run preview    # serve the build on 127.0.0.1:4173
```

- `?app=1` — the app, full screen (write, tag, pin, `⌘K`, `N`).
- `?v=e` — the board: a pannable surface of pinned captures, a glass tool rail,
  a minimap, the live film, an R3F note graph and a liquid-metal mark (default).
- `?v=d` — dark stage, live app window, pinned captures, film.
- `?v=a` letterpress · `?v=b` ledger · `?v=c` riso; keys `1`–`5` switch in dev.

## Stack

React 19 + TypeScript, built with Vite. Direction E adds
`@shadergradient/react` (three.js + react-three-fiber), an adapted MIT port of
`dashersw/liquid-glass-js` (`src/vendor/liquidGlass.ts`) and an adapted MIT port
of `collidingScopes/liquid-logo` (`src/components/LiquidMark.tsx`). Everything
else is plain CSS with per-direction tokens in `src/styles/`.

```
src/
  app/          the editor (NtsApp) — full screen at ?app=1, embedded in D
  variants/     PageA–PageE, one per direction
  components/   film, note orbit, chapter minis, reveal
  styles/       site.css (shared) + a.css…e.css (direction tokens)
  vendor/       adapted shaders
public/media/   stills and film recorded from the desktop app
worker/         asset worker used by deploy.json
```

## Media

`public/media/nts-{escribir,carpetas,grafo,buscar}.png` and `nts-film.{mp4,jpg}`
come from the real desktop app (`NTS.exe`, v1.3.0), driven over the Chrome
DevTools Protocol: markdown editor, nested folders, the Brain Graph and a
«lisboa» search. Stills are 1600×1000; the film is 1280×800, 11.96 s, and it
creates a note, creates a folder, then zooms out and drags the graph.

They are evidence, not decoration: never replace them with mockups. Re-record
rather than redraw, and rebuild so Vite copies `public/media` into `dist/`.

`scripts/record-app.mjs` and `scripts/record-film.mjs` capture the in-page demo
and the film.

## Deploy

`deploy.json` uploads `dist/` with `worker/index.js` serving assets through the
platform `ASSETS` binding.

## Docs

`DESIGN.md` is the art direction brief; `.agents/skills/nts-surface/SKILL.md`
covers how the app, the surfaces and the captures fit together.
