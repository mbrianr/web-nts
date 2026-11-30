# nts — design brief

Direction **E** is the newest surface and the default. D is the previous final
direction; A, B and C remain as earlier prototypes. Switch with
`?v=a|b|c|d|e` or the dev picker (keys `1`–`5`); `?app=1` opens the app.
Everything below is shared craft for A–D; E has its own spatial rules at the
end. E is the one direction allowed the liquid glass, the live gradient and
soft paper shadows that A–D refuse.

## Surfaces (A–D)

- **No glass, no gradient blobs, no blurred card shadows.** Separation comes from
  a 1px hairline or a hard offset (2–5px) in paper/ink, never a soft glow.
- Cards and frames use the direction's `--card` surface plus `--frame` border.
  Only popovers get a real shadow, because they sit above the page.
  Why: a soft shadow reads as generic SaaS; hairlines and offsets read as print.

## Color

- One accent per direction, used for emphasis words, rules, focus rings and one
  CTA. Never for body copy.
  Why: accent text at small sizes fails contrast and cheapens the page.
- Body text pairs: A `#17161A` on `#F5F1E8`; B `#EDE7DA` on `#101013`;
  C `#29251F` on `#F2EAD9`. All above 12:1.
- Riso red `#E0452F` is large type and shapes only (≈3.6:1 on cream).
- No second accent competes inside a viewport.

## Typography

- Display: Instrument Serif 400 only, never bolded; optical size does the work.
- UI: Instrument Sans Variable. Mono: Geist Mono Variable for labels, marginalia,
  numbers and keys. Never set a paragraph in mono.
- Italic is a tonal shift, used for one phrase per screen.
- Tracking: −0.03 to −0.045em on display, 0 on body, +0.12em on uppercase mono.

## Spacing & layout

- 12 columns (B uses 10, C uses 8), outer margin `clamp(20px, 5vw, 80px)`,
  section padding `clamp(64px, 9vw, 120px)`.
- Square corners by default (2px max); no pill shapes except tags and switches.
- Margins are content: mono notes live in the outer columns, not as decoration.

## Motion

- Entrances: `opacity` + `translateY(8–22px)`, `cubic-bezier(.23, 1, .32, 1)`,
  240–360ms, 40–60ms stagger between lines. No `ease-in` on entrances.
- Press feedback: `scale(.97)` in 120–160ms.
- Springs only for the draggable cita; keyboard actions (⌘K) never animate.
- Scroll: one scroll-driven moment (the sheet fold) with `animation-timeline: view()`,
  transforms only, static fallback when unsupported.
- Video: fetched near the viewport, paused offscreen, pausable, replaced by the
  poster under `prefers-reduced-motion`.
- Reduced motion: everything resolves to its final state; no fade-ins, no loops.

## Interaction

- The demo is a real editor: native input/textarea, real tag add/remove with
  `role="status"`, palette with `aria-activedescendant` and focus return, drag
  with a keyboard-accessible button alternative.
- The honest label "Demo: nada se guarda en la nube" is always visible.

## Copy

- Spanish, concrete, no "supercharge", no "AI-powered", no invented metrics.
- Numbers in the problem section are illustrative and labelled as an example.

## Direction E — nts / el tablero

- **A surface, not a page.** No vertical scroll. The viewport is a camera over
  a finite world: drag or wheel to pan, ⌘/Ctrl + wheel to zoom around the
  pointer, plus zoom/fit in the rail and a clickable minimap. The record is a
  board of pinned paper, not a sequence of sections.
- **Objects, not steps.** The real captures are printed on cream paper with
  pins; the film has its own paper card; the download is a ticket; the
  manifesto is a note; the graph is a live R3F cluster. Dashed threads tie the
  hero to the four capabilities. No numbered eyebrows, no stats row.
- **Type.** Bricolage Grotesque for display and UI (450–600, tight tracking);
  Instrument Serif italic for pinned captions and the manifesto; Geist Mono
  only for the map, zoom and platform metadata. The display is a grotesque
  here, not a serif.
- **Palette.** Ground #0d080f, cream #f4ecdf, paper #f0e5d1→#e9dcc4 with grain,
  ink #241e19, vermilion #ff5a36 for pins, one live dot and the film playhead.
  The shader runs oxblood #47131f → plum #2a1533 → petrol #0d2b3f, kept dim.
- **Materials.** The chrome wordmark is the liquid-logo shader; the vertical
  rail is the liquid-glass shader over a dark plum/rust snapshot; the field is
  shadergradient on a plane. These are the only glass/gradient surfaces in the
  project; A–D stay flat.
- **Camera.** `screenTarget` centers a world point; `flyTo` eases 680ms
  (instant under reduced motion). Destinations: inicio, la app (the overview at
  0.6), grafo, film, notas, descargar. The minimap mirrors the viewport and is
  clickable. `overflow: clip` on the stage is required: `hidden` lets focus
  scroll the stage and desync the camera.
- **Focus and keys.** The stage is a focusable region (arrows, ±, 0). Any
  focusable element in an offscreen node flies its node into view on focus. The
  rail is complete keyboard navigation.
- **Mobile.** Eight full-height spaces, horizontal snap: hero, three captures,
  graph, film, manifesto, ticket. Dots and count; no vertical page.
- **Motion.** One entrance: sheets fade and settle with a 55ms stagger. The
  graph sways gently; the gradient drifts. Reduced motion: static shader, mark
  and graph, no sheet transitions, camera jumps, poster instead of video.
- **Film.** The real 11.96s capture (0:12), muted, looping, autoplays only while
  the film card is more than 55% visible; time and vermilion progress bar;
  poster under reduced motion. Never claim more than the file shows.
- **Claims.** 5.819 notes, 6.822 links, v1.3.0 and Windows + Linux must hold. The
  graph node is explicitly a nine-note sample, not the full screen.

## Direction D — nts / señal

- **Product, not poster.** The hero window runs the in-browser demo; the four
  stills and the film are captured from the real desktop app (v1.3.0); never
  redraw them. Claims on the page (`5.819` notas, `266` carpetas, `.json`,
  `16 s`) must hold in the app data or in the recording.
- **Type.** Grotesk display (Instrument Sans, 500, −0.055em, line-height .87);
  exactly one serif italic word per headline (Instrument Serif italic, accent).
  No serif paragraph inside the landing surface.
- **Palette.** `#09090A` ground, `#F2EFE7` ink, one lime `#C9F24D`. Lime is for
  large type, one primary button, rules, ticks and live dots — never body copy.
- **Surfaces.** Hairlines (`rgba(242,239,231,.13)`) and one deep drop shadow
  under the app window and film frame. No glass, gradients or soft cards.
- **Motion.** Hero lines rise 520ms, stagger 80ms; stills crossfade 360ms on
  scroll (IntersectionObserver, not per-frame JS); step rail fades 260ms;
  marquee 44s linear; playhead 16s linear with the film. `⌘K` and `N` never
  animate. Reduced motion: static lines, no marquee, no playhead, poster only.
- **Scroll stage.** The stills pin in the wide left column and the four steps
  scroll past them, so each step brings its capture; on ≤1100px the media pins
  under the bar.
- **App.** Full screen at `?app=1`, embedded in the hero. Same engine, same
  cut-down margin (hidden in embedded) and the same keyboard model.
- **Closing.** Lime band, wordmark at 27vw, dark CTA. The only saturated
  full-bleed area on the page.
