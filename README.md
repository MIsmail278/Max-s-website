# Max Liu, Ph.D. — personal site

A static site. No build step, no dependencies, no framework. Open `index.html`
in a browser and it runs; drop it on any host (Netlify, Vercel, GitHub Pages,
S3, plain nginx) and it works as-is.

```
index.html
assets/
  css/style.css     design tokens + every component
  js/main.js        nav, reveal, timeline tabs, image loading
  img/              artwork goes here (see below)
content.md          the source copy this site was built from
```

## How images work

Every image slot is a `<figure class="media">` containing an `<img>` plus a
placeholder. The `<img>` reveals itself only once the file actually loads, so
**you swap artwork by dropping a file into `assets/img/` with the right name —
no markup changes needed.**

If a file is missing or fails to load, the placeholder simply stays — a quiet
dark panel carrying the page's own diagonal-hairline texture. Nothing breaks.
It used to also print the expected filename and a shot description as text
(`IMAGE / expertise-banner.jpg — wide shot: ...`); that was dev scaffolding
and read as debug output on what's meant to be a live page, so as of August
2026 it's hidden (`.media__ph-label, .media__ph-name { display: none; }` in
`style.css`) — a one-line revert if you want the hints back mid-build. The
same information lives in the table below regardless.

### Files to supply

| Filename | Where it appears | Crop / ratio | Notes |
|---|---|---|---|
| `hero-portrait.jpg` | Hero, right half | 1400 × 1867 (3:4) | **Supplied.** Studio headshot on black, graded and recomposed — see below. Earlier LinkedIn-derived version archived as `hero-portrait-linkedin-cutout.jpg` (+ `hero-portrait-cutout.png` master with alpha). |
| `journey.jpg` | "POWER" band | 736 × 736 (1:1) | **Supplied.** An arc jumping between two cables, graded — see below. |
| `about-portrait.jpg` | About, left half | 1400 × 1631 (~4:5) | **Supplied.** On-site solar farm shot, heavily graded — see below. |
| `expertise-banner.jpg` | "Expertise" banner | Wide, ~21:9 | Sits behind the title under a dark scrim, so detail is secondary. |
| `skating.jpg` | Skating feature, right panel | Portrait, ~4:5 | **Supplied.** Disney On Ice performance shot, graded and installed. |
| `nav-feature.jpg` | Menu overlay, right | Wide, ~16:10 | Optional. |
| `exp-anthropic.jpg` | Experience → Anthropic | Square | Optional, one per role. |
| `exp-aws.jpg` | Experience → AWS | Square | Optional. |
| `exp-utilities.jpg` | Experience → Utilities | Square | Optional. |
| `exp-uiuc.jpg` | Experience → UIUC | Square | Optional. |
| `logo-anthropic.png` | Timeline chip | Square, transparent PNG | Falls back to a text chip if absent. |
| `logo-aws.png` | Timeline chip | Square, transparent PNG | Same. |
| `logo-uiuc.png` | Timeline chip | Square, transparent PNG | Same. |
| `logo-utilities.png` | Timeline chip | Square, transparent PNG | Same. |
| `og-cover.jpg` | Link previews | 1200×630 | For social sharing. |
| `favicon.svg` | Browser tab | Square | Plus `apple-touch-icon.png` at 180×180. |

Export at roughly 2× the display size and compress. The hero and banner
images are the only ones large enough to be worth fussing over; keep them
under ~400 KB each.

### Hero image spec (the one that matters)

The hero pane is `object-fit: cover`, and its shape changes a lot with the
viewport — measured on the real page:

| Device | Pane (CSS px) | Aspect | Needs (device px) |
|---|---|---|---|
| iPhone SE | 360 × 387 | 0.93 | 720 × 774 |
| iPhone 13/14 | 375 × 490 | 0.77 | 1125 × 1470 |
| iPhone 15 Pro Max | 415 × 541 | 0.77 | 1245 × 1623 |
| iPad portrait | 753 × 806 | 0.93 | 1506 × 1612 |
| Laptop 1280 | 617 × 885 | 0.70 | 1234 × 1770 |
| Laptop 1440 | 695 × 900 | 0.77 | 1390 × 1800 |
| Desktop 1920 @2× | 929 × 1080 | 0.86 | 1858 × 2160 |
| 5K / ultrawide @2× | 1241 × 1440 | 0.86 | 2482 × 2880 |

**Supply one file: `2000 × 2600 px`** (portrait, ~3:4). That covers every
case up to a 1920 HiDPI display without upscaling. Minimum usable is
1400 × 1820. Export JPEG at quality 78–82, aiming under 400 KB.

**Safe area.** Because the pane can be anything from 0.70 to 0.93 wide-to-tall,
`cover` trims different edges on different devices. The crop is biased to the
top (`object-position: 50% 15%`) so the torso is what gets cut, never the
head. Compose to these margins:

- Leave **8–12% empty above the hair** — the very top can be trimmed.
- Keep the **face within the central 90% horizontally** — up to ~5% comes off
  each side on narrow laptop panes.
- Keep the **head and shoulders inside the top 70%** of the frame.
- Put **nothing important in the bottom 25%** — it dissolves into the page.

**On resolution:** the headshot supplied so far is only 800 × 800 px. It was
upscaled to fill a 900 × 1200 frame, which is fine on a standard laptop but
will look soft on a high-DPI or 4K display, where the browser wants roughly
1858 × 2160. Sending the original camera-resolution file is the single
biggest quality win available.

## Design system

Everything is driven by custom properties at the top of `style.css`, so
retuning the whole site is a few lines.

**The palette is three colours and nothing else:**

| | Hex | Role |
|---|---|---|
| Canvas | `#000000` | Page ground |
| Type | `#ffffff` | All text |
| Accent | `#c15f3c` | Eyebrows, links, primary buttons, active timeline state |

There is no fourth hue anywhere in the stylesheet. Every "grey" is white at
reduced alpha (`--fg-muted`, `--fg-faint`, `--surface`, `--rule`), and every
tint of the accent is that same hue lightened or darkened (`--accent-bright`,
`--accent-deep`, `--accent-wash`). The contact panel inverts the first two —
white ground, black type — and keeps the same accent.

Two contrast notes, both deliberate:
- Accent buttons use **black** text, not white. White on `#c15f3c` is 4.2:1
  and fails WCAG AA for body-sized text; black on it clears 4.9:1.
- Small text on white uses `--accent-deep` rather than the accent itself, for
  the same reason.
- **Type** Cormorant Garamond for display (the roman/italic pairing in every
  headline), EB Garamond for body copy, Inter for eyebrows, buttons, and
  metadata. Alex Brush for the `M` monogram — replace with a real signature
  SVG when one is available.
- **Scale** every size is a `clamp()`, so there are no layout jumps between
  breakpoints; the type fluidly resizes from 360px to 1560px.
- **Rhythm** sections use a single `--section-y`; hairlines at `--rule`
  separate them, matching the reference's thin-rule editorial structure.

## The hero portrait

Source was 1254 × 1254 square, already lit on a dark backdrop. Four things were
done to it, in this order:

1. **Black point crushed to true zero.** The backdrop measured 2–7 per channel,
   not black. Against the page's `#000000` that reads as a faint lighter block
   where the image sits. Input black was mapped from 9 → 0 and the white point
   lifted 237 → 255, which also adds contrast; clipping stays at 0.012% of
   subpixels, i.e. specular highlights only.
2. **Gentle S-curve** for midtone separation, then a 1.35× Lanczos upscale and a
   restrained unsharp pass (amount 0.55 — enough to restore micro-contrast after
   resampling, not enough to halo the jaw and hairline).
3. **Recomposed square → 3:4.** The subject was mapped first: hair crown at
   y=55, face centre at x=623. It is placed so the crown sits at 11% from the
   top and the eyes land near the upper third — standard portrait framing, and
   it gives the crop room to breathe at every panel aspect the hero can take.
4. **Torso dissolved.** The shirt sits around luma 17 after grading, so ending
   it at the frame edge would draw a faint horizontal line across the page. A
   linear falloff over the bottom 320px takes it to zero instead.

Verified: background reads `0,0,0` at all sampled points, the falloff is
monotonic to zero with no banding, and the composition holds at 390 / 768 /
1440 without clipping the crown.

Note this file is AI-generated rather than a photograph — flagged at the time,
chosen deliberately for the resolution. `hero-portrait-linkedin-cutout.jpg` is
the real headshot if you want to swap back.

## The About photograph

This is the only daylight image on the site, and it arrived bright: mean luma
161 against a mid-grey of 128, 23% of pixels in the top histogram bin, 4.5%
already blown, and a strong cyan cast in the sky. Dropped in raw it would have
been a glowing blue rectangle in the middle of a black page.

The grade pulls the whole tone curve down (midpoint 0.5 → 0.32) while rolling
the top off to 0.88 rather than clipping, so the sun survives as a highlight
instead of a white hole. Saturation goes to 46%, the cyan is shifted toward
neutral and the mids warmed to meet the terracotta accent, and a two-stage
unsharp — wide radius for local contrast, narrow for edge detail — puts
definition back into the panel rows, which were hazy in the original.

The result reads as a moody documentary frame: panels near-black, sky muted,
the white hoodie the brightest thing left so the eye lands on the subject. A
lighter grade was tried first and left the sky too blue to belong.

Edge falloff is CSS, not baked: heaviest on the inner edge against the copy,
lighter on the page edge, rolled off top and bottom. Like the skating photo,
the source (680 × 792) is upscaled — here about 1.75× — so it is soft on
retina if you look closely. A larger original would fix that.

## The POWER band image

This slot works differently from the other three: it's a CSS `mask-image`
(`radial-gradient(closest-side, #000 52%, transparent 88%)`), not a hand-built
gradient overlay. That mask does true alpha transparency — past 52% radius the
photo fades out to reveal actual page content (including the diagonal
hairline texture), not a flat colour match to black. So unlike the hero, about
and skating photos, this one needed no manual edge treatment; the falloff is
free.

What it did need: the source carried a teal-cyan cast throughout (background
sampled ~R1 G12 B17 up to ~R31 G46 B50 — blue and green consistently ahead of
red), which sits opaque inside the mask's 52% inner radius and would have read
as a cold disc against the page's neutral black and the site's warm terracotta
accent. Fixed with a shadows/mids colour-balance push toward red and away from
blue, *then* a black-point crush (order matters — doing it in the other
sequence drove a reddish tint into the blacks instead of neutral, caught by
sampling all four corners before settling on this order). Corners land within
0–6 of true black now, effectively invisible against `--ink`.

The subject needed no repositioning: its brightest-pixel centroid sits at 56%
horizontal / 49% vertical of the original 2:3 frame, which is close enough to
dead-center that a plain center-square crop keeps it centered with no
manual offset.

One deliberate non-fix: a faint dark green-teal glow remains immediately
around the arc itself. That's the discharge's own light bleeding into the air
around it, not a colour-cast leftover — stripping it out would flatten what
should read as physically lit. It was kept because it's diegetic, and it
stays contained near the center where the mask is fully opaque anyway.

Note the arc's own palette — white-hot core, orange embers — sits close to the
site's `--accent` (`#c15f3c`) without any push in that direction; that's the
source image, not the grade.

Same resolution caveat as the other three: native 736×736 against a slot that
can render up to 34rem (544px) — comfortable at 1×, soft at full retina 2×.
Matters less here than on the portraits, since an electric arc has no fine
detail (hair, skin texture) for softness to be visible against.

### Bringing the W back

Dropping the arc photo into the circle fully hid the middle "W" of POWER: the
circle (up to 544px) is far wider than a single glyph, and the flex row's
`space-between` layout plus the stage's grid-centering put the W's visual
center at exactly the same point as the circle's — so no z-index reordering
could reveal a "peeking tip," the letter is simply engulfed on every side.

Solved with a second, hollow W (`.wordband__w-ghost`) layered *above* the
photo: outline only, no fill, so the arc reads straight through the letter's
counters instead of a solid glyph fighting the image's brightest, busiest
patch for attention. It's centered with the same `top: 50%; left: 50%;
transform: translate(-50%, -50%)` trick as `.wordband__media`, so it tracks
the circle exactly at every breakpoint without needing to measure where the
real (now purely spacing-only, still invisible) W sits in the flex row.
Stroke width is set in `em` (`0.013em`) rather than a fixed px value so it
scales proportionally between the mobile and desktop `--fs-giant` sizes
instead of going either too heavy or too thin at one end.

## Empty-state banner height

`.banner`'s min-height (`clamp(20rem, 46vw, 34rem)`, up to 544px) is sized for
a real photo — every other section that uses this pattern (hero, about,
skating, wordband) has one, so the height reads as a deliberate hero moment
rather than empty space. Expertise's banner doesn't have its image yet, so
that height was being reserved for nothing: a title floating in ~650px of
near-total black (544px banner + a 112px `.section--tight` top padding
stacked right after it), which reads as a layout bug rather than a choice.

Fixed with a `:has()` empty-state override rather than just picking a smaller
static number: `.banner:not(:has(.media__img.is-loaded))` collapses the
height to a modest `clamp(13rem, 20vw, 18rem)` only while there's truly no
loaded image, and `#expertise:has(...)` similarly halves that trailing
`.section--tight` padding. `main.js` only adds `.is-loaded` once an `<img>`
actually decodes (`naturalWidth > 0`), so the moment `expertise-banner.jpg` is
supplied, both rules stop matching and the full generous height returns on
its own — no follow-up edit needed when the photo arrives.

## Timeline logos

Each chip in the timeline rail has a logo slot (`logo-uiuc.png`,
`logo-utilities.png`, `logo-aws.png`, `logo-anthropic.png`) that falls back to
a letterspaced wordmark when the file is absent — which is the current state.

The slot is finished and tested. Drop a file in and it takes over
automatically: the mark is sized with `object-fit: contain` and capped on both
axes (56% wide, 40% tall) so a wide wordmark and a square glyph both land at a
similar optical weight, a `grayscale → brightness(0) → invert` filter flattens
any brand colour to the site's white, and the wordmark fallback fades out on
load. Inactive chips sit at 68% opacity, the selected one at 100%.

**Supply one-colour / white versions where the brand offers them.** The CSS
forces monochrome regardless, but starting from an official mono asset gives a
better result than flattening a full-colour logo, and several brand guidelines
require it. SVG or a transparent PNG at 2× the chip size (roughly 240px on the
long edge) is plenty.

### The three marks

| Mark | File | Provenance |
| --- | --- | --- |
| Utilities | `logo-utilities.svg` | Not a logo — a transmission-pylon **pictogram** drawn for this site. "Utilities" is a sector, not a company, so no trademark exists to use. A sector symbol represents the category honestly instead of implying a specific employer. Strokes are set heavier than a typical line icon (4.4 in a 48-unit viewBox) because it sits beside solid filled logotypes and needs comparable optical weight at ~40px. |
| AWS | `logo-aws.png` | Official asset from Amazon's own CDN (`a0.awsstatic.com/libra-css/images/logos/aws_logo_smile_1200x630.png`, 17 KB). The navy plate was keyed to transparency by luma and the mark cropped to its bounds — 402 × 242, white with a clean alpha. |
| Anthropic | `logo-anthropic.svg` | Anthropic publishes brand assets via Brandfolder, stated as "publicly accessible for usage." The official two-path glyph from anthropic.com; `currentColor` resolved to an explicit black fill since the site renders it as a one-colour white mark. |

**On the AWS mark:** Amazon's published trademark guidelines require prior
written permission for logo use, and their fair-use allowance is explicitly
"plain text only (no logos)." This was raised and the site owner chose to
proceed with the mark supplied. Permission, if ever wanted, is
trademarks@amazon.com. Reverting is a one-line change — point the chip at a
file that does not exist and the `AWS` wordmark fallback takes over.

All three chips now carry a mark, so the wordmark fallback no longer shows —
but it is still wired and still the safety net if a file goes missing.

The chips are tuned to read as peers:

- Marks are capped at 44% wide / 32% tall, well below the space available, so
  a mark never towers over the chip that holds it.
- A single bounding-box cap cannot balance marks of different proportions — an
  upright mark hits the height limit while still looking small beside a wide
  one. `.timeline__chip--upright` gives those their own caps (32% / 40%), tuned
  by eye. The pylon uses it; the AWS lockup does not.
- Opacity is pinned to the type tokens — `0.46` inactive to match `--fg-faint`,
  `1` selected to match `--fg` — so a mark and a wordmark fallback travel the
  identical lightness ramp.

### Removed, August 2026

The University of Illinois timeline stop and the standalone Education block
(Ph.D. 2017, M.S. 2013, B.S. 2011) were both removed at the owner's request, so
the timeline is the single career narrative. Note the Education block also
carried the **B.S. from Missouri University of Science & Technology** (4.0 GPA,
summa cum laude, ranked 1st of 150) — that credential is no longer anywhere on
the page. Illinois still appears in the About paragraph and the dissertation
credit, which was the agreed outcome.

Consequences handled: the timeline progress bars dropped from four spans to
three (`main.js` maps `bars[index]` positionally, so a stale span would have
desynced the indicator), and `.awards` gained a 46rem cap because it is now the
sole child of its `.cols-2` grid and `auto-fit` was stretching it across the
full shell.

Two caveats:

- **"Utilities" has no logo**, because it is not a company — the content refers
  to "two major utility companies" without naming them. Either name them and
  use their marks, or leave that chip as a wordmark. Leaving it as a wordmark
  while its neighbours carry logos will look inconsistent, so the honest
  options are all-logos (after naming the utilities) or all-wordmarks.
- **Trademarks are the site owner's call.** Using a company's logo to show
  where you worked is ordinary nominative use, but the assets should come from
  each company's own brand/press page rather than a search result, and some
  brands restrict recolouring or altering their mark.

## The skating feature

The supplied performance photo is portrait (640 × 751). Dropping that into a
21:9 banner would have shown a horizontal sliver of it, so the section was
rebuilt as a `.feature` — giant italic title on the left, full-height portrait
panel on the right, echoing the hero's composition. The photo keeps its own
proportions at every breakpoint; stacked layouts give it a 4:5 box, which is
within a hair of the file's native 0.85.

The image was graded rather than used raw: contrast lifted, saturation pulled
back to ~52%, the blue stage wash shifted toward neutral, and the shadows
crushed so the background falls to true `#000000` and meets the page canvas
seamlessly. Edges dissolve via CSS gradients, not baked in, so the treatment
survives a future re-crop. A duotone version was tried and rejected — it read
as a filter and killed the ice-blue drama.

Note the source is 640 × 751 and is upscaled ~2× to fill the panel. It holds
up at normal viewing distance but a higher-resolution original would be
sharper on retina screens.

## Behaviour

`main.js` is vanilla and dependency-free. Each module no-ops if its markup
is absent.

- Full-screen nav overlay with a focus trap, `Esc` to close, and body scroll lock.
- Experience timeline is a real WAI-ARIA tab set — arrow keys, `Home`/`End`,
  roving `tabindex`.
- Scroll reveals via `IntersectionObserver`, disabled under
  `prefers-reduced-motion`. The `.js` class on `<html>` means content is never
  hidden if scripting fails.
- Header gains a blurred background once scrolled.

## Accessibility

Skip link, semantic landmarks, visible focus rings, `aria-current` on the
active nav item, decorative images marked `alt=""`, and a full
`prefers-reduced-motion` path. Button and link colours were chosen to clear
WCAG AA — brass buttons use near-black text rather than white for this reason.

## Still to do

- Supply the images above.
- Replace the `M` monogram with a real signature mark if wanted.
- Decide whether the timeline's **Utilities** and **UIUC** entries stay — they
  were derived from the About copy, not from a supplied job description.
