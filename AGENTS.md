# nts

Before building or changing UI, read `DESIGN.md`.

- The app lives in `src/app/NtsApp.tsx` + `src/styles/app.css`; it runs full
  screen at `?app=1` and embedded in the hero of the landing.
- The landing is direction D — "nts / señal": `src/variants/PageD.tsx` and
  `src/styles/d.css` (dark stage, live app window, pinned stills, film). D is the
  only surface in the project; there is no picker and no other prototype.
- Media is evidence: `public/media/nts-*` is captured from the installed desktop
  app (see README); never replace it with mockups, and rebuild after recording.
  The stills are 1600×1000 and the film is 1280×800.
- Design skills are vendored in `.agents/skills/emilkowalski/skills/`.
- Dev server must bind `127.0.0.1`: `bun run dev`.
