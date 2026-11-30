# nts — design brief

Direction **D — «nts / señal»** is the only surface in the project: dark stage,
live app window, pinned stills, film. `?app=1` opens the app full screen.

## Direction D — nts / señal

- **Product, not poster.** The hero window runs the in-browser demo; the four
  stills and the film are captured from the real desktop app (v1.3.0); never
  redraw them. Claims on the page (`markdown`, `∞` carpetas, `.json`) must hold
  in the app.
- **Type.** Grotesk display (Instrument Sans, 500, −0.055em, line-height .87);
  exactly one serif italic word per headline (Instrument Serif italic, accent).
  No serif paragraph inside the landing surface.
- **Palette.** `#09090A` ground, `#F2EFE7` ink, one lime `#C9F24D`. Lime is for
  large type, one primary button, rules, ticks and live dots — never body copy.
- **Surfaces.** Hairlines (`rgba(242,239,231,.13)`) and one deep drop shadow
  under the app window and film frame. No glass, gradients or soft cards.
- **Spacing.** Section padding `clamp(64px, 9vw, 120px)` scaled down on the
  narrower `--dpad`; square corners (2px max); mono notes in the outer columns.
- **Motion.** Hero lines rise 520ms, stagger 80ms; stills crossfade 360ms on
  scroll (IntersectionObserver, not per-frame JS); step rail fades 260ms;
  marquee 44s linear; playhead follows the film. `⌘K` and `N` never animate.
  Reduced motion: static lines, no marquee, no playhead, poster only.
- **Scroll stage.** The stills pin in the wide left column and the four steps
  scroll past them, so each step brings its capture; on ≤1100px the media pins
  under the bar.
- **App.** Full screen at `?app=1`, embedded in the hero. Same engine, same
  cut-down margin (hidden in embedded) and the same keyboard model.
- **Copy.** Spanish, concrete, no "supercharge", no "AI-powered", no invented
  metrics, no counts read out of the author's database.
- **Closing.** Lime band, wordmark at 27vw, dark CTA. The only saturated
  full-bleed area on the page.
