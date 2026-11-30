# nts

Before building or changing UI, read `DESIGN.md` and
`.agents/skills/nts-surface/SKILL.md`.

- The app lives in `src/app/NtsApp.tsx` + `src/styles/app.css`; it runs full
  screen at `?app=1` and embedded in the hero of direction D.
- Direction E (newest, default) is a **spatial board, not a scrolling
  landing**: `src/variants/PageE.tsx` pans and zooms a world of pinned notes
  (`boardNodes.ts`), with a glass tool rail (`BoardDock`), a minimap
  (`BoardMap`), the real film (`BoardFilm`) and a live R3F note graph
  (`NoteOrbit`). It uses `@shadergradient/react` (three + R3F), the typed port
  of `dashersw/liquid-glass-js` (`src/vendor/liquidGlass.ts`) and the port of
  `collidingScopes/liquid-logo` (`LiquidMark.tsx`). Glass/gradient are
  intentional only here; A–D stay flat.
- Direction D remains at `?v=d`; A/B/C are earlier prototypes (`?v=a|b|c`).
- Media is evidence: `public/media/nts-*` is captured from the installed
  desktop app (see README); never replace it with mockups. Rebuild after
  recording so Vite copies the files into `dist/`. The stills are 1600×1000
  and the film is 11.96 s (labelled 0:12) at 1280×800.
- Design skills are vendored in `.agents/skills/emilkowalski/skills/`.
- Dev server must bind `127.0.0.1`: `bun run dev`.
