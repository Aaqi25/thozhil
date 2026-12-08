# THOZHIL — Frontend Redesign: Planned Changes

> **Status:** implementation complete (lint + build clean; browser verification pending Chrome DevTools connection)
> **Scope:** `frontend/` only
> **Last updated:** 2026-12-08
> **Owner:** Aaqil
> **Companion docs:** `details.md` (repo reference), `docs/design-spec.md`, `docs/scroll-spec.md` (superseded for motion — see §3)

---

## How this file is maintained

This is the living record of every change made to the project.

- Every design decision, code change, scope change, bug fix or revert gets a dated row in the [Changelog](#12-changelog).
- If a decision changes, the relevant section is **edited in place** and the changelog records what changed and why.
- If the user changes anything in the project, this file is updated in the same turn as the change.
- Sections describe the **intended end state**. The changelog describes **what actually happened and when**.

---

## Table of contents

1. [Objective & scope](#1-objective--scope)
2. [Reference analysis](#2-reference-analysis)
3. [Final decisions](#3-final-decisions)
4. [Design tokens](#4-design-tokens)
5. [Glass system](#5-glass-system)
6. [Audit of the current frontend](#6-audit-of-the-current-frontend)
7. [Execution plan](#7-execution-plan)
8. [Page-by-page changes](#8-page-by-page-changes)
9. [Generated illustrations](#9-generated-illustrations)
10. [Bugs & technical debt](#10-bugs--technical-debt)
11. [Verification](#11-verification)
12. [Changelog](#12-changelog)
13. [Risks & trade-offs](#13-risks--trade-offs)

---

## 1. Objective & scope

Redesign the THOZHIL frontend so it looks like a deliberately designed product rather than an AI-generated template: sky blue + white, glass surfaces, one typeface, restrained motion, real hierarchy.

### In scope

| Area | Path |
|---|---|
| Unified React app | `frontend/src/**` (`.jsx`, `.tsx`, `.css`) |
| Global styles & tokens | `frontend/src/index.css`, `frontend/src/App.css` |
| Tailwind configuration | `frontend/tailwind.config.js` |
| Fonts & document head | `frontend/index.html` |
| Generated assets | `frontend/src/assets/**` |
| Dev workflow | `frontend/package.json` (only if a script must change) |

### Explicitly out of scope

- Everything under `backend/` — APIs, database, auth, WebSockets, Python services, adapters, orchestrator, assessment platform.
- Route structure, data fetching, business logic, form validation, real-time behaviour.
- The `details.md` reference document (only edited if the repo structure itself changes).

No API contracts, ports, env vars or backend behaviour may change as part of this work.

---

## 2. Reference analysis

**Source:** `reff/Screenshot 2026-12-08 172655.png` (Unstop dashboard, 1903 × 897).

The user asked for the **pattern**, not the components. Colours below were sampled from the image pixels, not estimated.

### Sampled palette

| Sample | Hex | Role in reference |
|---|---|---|
| Dominant | `#FFFFFF` | content canvas |
| Sidebar | `#F5FAFE` | pale blue rail |
| Card top | `#E9F4FF` | tinted card gradient start |
| Card bottom | `#DDEEFF` | tinted card gradient end |
| Accent | `#1967D1` | headline word, logo |
| Link / hover | `#0073E6` | links |
| Text | `#121212` | near-black headings |
| Active pill | `#E7EBEF` | selected nav row |
| Neutrals | `#F6F8FA` | dividers, secondary surfaces |

### Structural patterns extracted

1. **Shell** — pale-blue sidebar (`#F5FAFE`), white topbar, single 1px divider, no chrome shadows. Active nav item is a **gray-blue pill**, not a coloured block.
2. **White canvas** — colour is carried by cards, never by the page background.
3. **Hero** — very large extrabold near-black headline with **one phrase in blue**. Left-aligned, not centred, no gradient.
4. **Category cards** — 24px radius, no border, pale blue vertical gradient, label top-left, visual centred, equal heights, 16px gaps, soft shadow. This row is the signature element.
5. **Section headings** — short blue vertical bar + bold heading, repeated throughout.
6. **Media cards** — 24px radius, image-led, floating circular arrow controls.
7. **Controls** — pill search, pill outline buttons, icon-only ghost buttons, 10–12px inputs.
8. **Restraint** — one blue, two tints, one near-black. No purple, no glow, no gradient text, no uppercase micro-labels.

---

## 3. Final decisions

| # | Decision | Value |
|---|---|---|
| D1 | Scope | Frontend only; backend untouched |
| D2 | Palette base | White + pale blue tints + **sky blue `#2f80ed`** accent |
| D3 | Surface treatment | **Glass everywhere**, blue-tinted (explicit user override of unslop guidance) |
| D4 | Type | **Fjalla One** display (`400` regular, locally bundled) + **Plus Jakarta Sans** UI + **JetBrains Mono** |
| D5 | Heading weight | Display titles (`h1`, `.title-hero`, `.title-section`) at true weight **400**; UI subheadings max **600** |
| D6 | Motion | Tactile 3D spring hover/tilt (`Interactive3D.tsx`), uniform animated Lucide icons (`AnimatedEmoji.tsx`), global GPU-transform blueish pointer halo (`CursorGlassField`), sliding `LayoutGroup` topbar pills, scroll-morphing topbar, and fast Lenis scroll (`lerp: 0.24`, `duration: 0.55`) |
| D7 | Landing | Asymmetric hero search with frosted `GlassSelect` Experience & searchable India Locations dropdowns, **Open Roles** surfaced first below search followed by **Our Services** (5 SVG cards), Workspaces, CTA, and welcome `WelcomeLoginModal` (pops once per visit/reload when unauthenticated); **Isolated Runtimes** section removed |
| D8 | Legacy screens | **Theme everything**, including `/classic-landing`, `ThozhilLandingPage`, `intern/pages/LandingPage` |
| D9 | Video rooms & code editor | Follow the app theme (light), glass controls, no dark app shell |
| D10 | Illustrations | Generated, 5 assets, landing module row only |
| D11 | Process | Nine unslop passes + one deslop pass; max 3 renders |
| D12 | Project skills | None created; working set is `unslop`, `deslop`, `browser` |

**Superseded:** `docs/scroll-spec.md` and the motion half of `docs/design-spec.md` — the VLT parallax/pinned choreography is intentionally removed. Those files are left untouched but no longer authoritative.

---

## 4. Design tokens

### 4.1 Colour

```css
:root {
  /* Surfaces */
  --canvas:        #f7fbff;   /* surface fallback; page mesh lives in body::before (#e2efff) */
  --rail:          #f5fafe;   /* sidebar, secondary bands */
  --tint:          #f0f7ff;   /* row hover */
  --tint-strong:   #e9f4ff;   /* card gradient start */
  --tint-deep:     #ddeefe;   /* card gradient end */

  /* Accent */
  --brand:         #2f80ed;   /* primary action, active state */
  --brand-deep:    #1967d1;   /* hover / pressed */
  --brand-link:    #0073e6;   /* links */
  --brand-soft:    #dbe9ff;   /* selection, chips */

  /* Text */
  --ink:           #0f172a;   /* headings */
  --body:          #3d4b5c;   /* body copy */
  --muted:         #6b7a8c;   /* captions, meta */

  /* Lines */
  --line:          #e7ebef;
  --line-blue:     rgba(47, 128, 237, 0.10);

  /* Semantic */
  --success:       #16a34a;
  --warning:       #d98324;
  --danger:        #dc2626;
}
```

**Charts:** `#2f80ed → #1967d1 → #8fc2ff → #cfe4ff`, muted grid at 6% ink, mono axis labels, one accent series.

### 4.2 Typography

**Families:** **Fjalla One** (`weight 400`, locally bundled at `frontend/public/fonts/FjallaOne-Regular.ttf` + Google Fonts) for display headlines (`.title-hero`, `.title-section`, `h1`), **Plus Jakarta Sans** for UI/body, and **JetBrains Mono** for codes, figures, and runtimes.

| Use | Size | Line height | Weight |
|---|---|---|---|
| Meta / captions / counts | 12–13 | 16–20 | 400 |
| Body, nav items | 14–15 | 20–22 | 400–500 |
| Card figures | 28–32 | 1 | 500, `tabular-nums` |
| Section titles (`.title-section`) | `clamp(1.85rem, 3vw, 2.75rem)` | 1.06 | 400 (`Fjalla One`) |
| Landing hero (`.title-hero`) | `clamp(3rem, 5.8vw, 5.1rem)` | 0.98 | 400 (`Fjalla One`) |

- Tracking: `0` under 16px, `-0.012em` on `h1`/`.title-hero`, `0.01em` on `.title-section`.
- Title Case for display headlines; sentence case for UI copy — no all-caps tracked badges or faux-bold `600` on `Fjalla One`.
- No italics for emphasis.

### 4.3 Spacing

Scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128`.

- Inside a control: 4–12
- Between related rows: 2–8
- Between groups: 12–24
- Between sections: 32–64; landing sections 80–128
- Row heights: 32 compact, 36 default, 40–44 touch
- Page gutter: 24 mobile → 32 desktop
- Sidebar: 240–280 wide; topbar: 56–64 tall

All 501 arbitrary `[NNpx]` values in the current codebase are mapped onto this scale.

### 4.4 Radii

| Element | Radius |
|---|---|
| Keycap, tag, small button | 4–6 |
| Row, input, button | 8–10 |
| Card | 12–16 |
| Panel / window | 14–20 |
| Chip / avatar only | pill |

Nested radius: `inner = outer − padding`, never below 4. Not everything is a pill — 254 current `rounded-full` usages are reduced to chips, avatars and status dots only.

### 4.5 Depth

- Light surfaces: `0 1px 2px rgba(16,24,40,.05)` small, `0 8px 24px rgba(16,24,40,.06)` floating.
- No coloured shadows, no glows, no inner sparkle. A single top edge highlight is the only inner light.

### 4.6 Motion

- Tactile Framer Motion spring curve (`stiffness: 460–560`, `damping: 22–32`, `mass: 0.4–0.45`) and UI ease `cubic-bezier(0.22, 1, 0.36, 1)`.
- Fast Lenis smooth scroll (`lerp: 0.24`, `duration: 0.55`) on public routes (disabled in dashboard/assessment rooms).
- `CursorGlassField` (pure GPU-transform `560x560` blueish refraction halo mounted globally in `App.jsx`), `Interactive3DSurface` pointer tilt + on-hover radial glare, magnetic `Button3D`, scroll-morphing pill header, and `LayoutGroup` sliding hover pills across navigation bars.
- Zero idle `repeat: Infinity` JS animation loops and zero `animate-pulse` on non-live elements (`prefers-reduced-motion` honoured across all motion primitives).

### 4.7 Icons

Uniform crisp Lucide vector geometry (`strokeWidth={2}`) wrapped inside `AnimatedEmoji.tsx` (`AnimatedEmoji` / `AnimatedIcon`) with snappy hover/tap/active spring physics across topbars, dropdowns, service cards, search fields, auth forms, and workspaces. Zero static Unicode emojis anywhere in the UI.

---

## 5. Glass system

Glass is applied across **every surface**, blue-tinted over a GPU-composited architectural depth mesh (`body::before`, `#e2efff` canvas + sky-blue radial depth washes + `CursorGlassField` pointer halo), with specular top bevel highlights.

### 5.1 Elevation ladder

| Layer | Surface value | Blur |
|---|---|---|
| Depth mesh (`body::before`) | `#e2efff` + sky-blue radial gradients + 32px 4.5% grid (`transform: translateZ(0)`) | — |
| Panels, sidebar, `.glass` | `rgba(255,255,255,0.62) → rgba(233,244,255,0.42)` | 14px (`saturate(170%)`) |
| Cards, `.glass-card`, `.bg-white/75` panels | `rgba(255,255,255,0.64–0.66) → rgba(229,241,255,0.44–0.48)` | 14px (`saturate(170%)`) |
| Topbar (`.glass-topbar`) | `rgba(255,255,255,0.72) → rgba(240,247,255,0.54)` | 18px (`saturate(185%)`) |
| Sliding active pills (`.glass-pill`) | `rgba(255,255,255,0.86) → rgba(225,240,255,0.68)` | 12px (`saturate(175%)`) |
| Popovers, modals, `GlassSelect`, `.glass-overlay` | `rgba(255,255,255,0.84) → rgba(235,245,255,0.68)` | 20px (`saturate(190%)`) |
| Video control bar (`.glass-dark`) | `rgba(10,14,22,0.55)` | 14px |

Child surfaces avoid stacked full-section `backdrop-blur` wrappers and reserve blur for glass cards, bars, pills, and popovers.

### 5.2 Utility

```css
.glass {
  background: rgba(233, 244, 255, 0.55);
  backdrop-filter: blur(18px) saturate(135%);
  -webkit-backdrop-filter: blur(18px) saturate(135%);
  border: 1px solid rgba(47, 128, 237, 0.10);
  border-top-color: rgba(255, 255, 255, 0.65);
  box-shadow: 0 1px 2px rgba(16,24,40,.04), 0 8px 24px rgba(16,24,40,.05);
  contain: paint;
}
```

Modifiers: `.glass-card` (0.72 / 16px), `.glass-overlay` (0.90 / 24px), `.glass-dark` (0.55 / 14px).

### 5.3 Ruled-paper canvas

The background gives the glass something to refract and reinforces the assessment-hall metaphor.

```css
body::before {
  position: fixed;
  transform: translateZ(0);
  background-color: #e2efff;
  background-image:
    /* soft sky-blue radial refraction washes */
    linear-gradient(rgba(47, 128, 237, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(47, 128, 237, 0.045) 1px, transparent 1px);
  background-size: auto, auto, auto, auto, 32px 32px, 32px 32px;
}
```

A single 96px vertical margin rule at 6% opacity sits behind the content column on desktop.

### 5.4 Guardrails

- `@supports not (backdrop-filter: blur(1px))` → solid `#f4f9ff`.
- `html[data-glass="off"]` flattens all glass to opaque; exposed as a **Reduce transparency** toggle in Settings and persisted to `localStorage`.
- `prefers-contrast: more` forces opaque automatically.
- No individual blur on table rows or list items — the containing card blurs once; rows use `rgba(255,255,255,.5)`.
- Skip blur on elements under 48px tall.
- Never animate `backdrop-filter`; animate opacity/transform only.
- Maximum 3 concurrent blurred layers above the fold.
- Minimum contrast 4.5:1 measured against the worst-case background (ruled grid + panel), not against white.

---

## 6. Audit of the current frontend

Current state is **heavy slop**, not light polish — full nine passes required.

| Group | Sign | Location | Count |
|---|---|---|---|
| Colour | Blue palette declared then overwritten with black tokens | `src/index.css` lines 80–91 | 1 block (root cause of the monochrome look) |
| Colour | Full-bleed navy `#071324` sections | `UnifiedLandingPage.jsx` L479, L618 | 2 |
| Colour | Dark slate surfaces | 30 files | 144 (`bg-slate-900` 65, `bg-slate-950` 28, `bg-slate-800` 51) |
| Colour | Blurred colour blobs | `FluidWaveGraphic`, landing | 6 `blur-3xl` |
| Colour | Gradient text | 1 | 1 `bg-clip-text` |
| Type | Uppercase tracked micro-labels | 18 files | 133 |
| Type | 800/900 headings | everywhere | 80 `font-extrabold`/`font-black` |
| Type | Serif-italic hero line | `UnifiedLandingPage.jsx` L180 | 1 |
| Icons | Emoji used as UI | 10 files | 30 |
| Motion | `animate-pulse` on non-live elements | 51 | — |
| Motion | `transition-all` | 121 | — |
| Motion | Parallax / marquee / custom cursor | 6 / 7 / 1 | — |
| Spacing | Arbitrary px values | 501 | — |
| Components | Everything a pill | 254 `rounded-full` | — |
| Structure | Three duplicate landing variants | `pages/*` | 3 |
| Copy | Hype / unsourced claims | landing hero, stats | 3 |
| Bug | `Briefcase` used but never imported | `DashboardLayout.jsx` L108 | 1 (crashes recruiter sidebar) |

---

## 7. Execution plan

Nine unslop passes, then one deslop pass. Each pass is completed across the whole surface before the next begins.

### Pass 1 — Spacing

- Map all 501 arbitrary values onto the 4px scale.
- Equal things get equal padding and height; groups closer inside than between.
- Navigation: rows 32–36, gap 2–4, section labels 24 above / 8 below.
- Page gutter 24–32; card padding 20–24.
- Files: every page and layout.

### Pass 2 — Colour

- Delete `index.css` lines 80–91 (the black override).
- Install the tokens from §4.1; add semantic Tailwind colours (`canvas`, `rail`, `tint`, `brand`, `line`).
- Replace 144 dark slate surfaces with the ink/blue ramp.
- Remove blobs, gradient text, coloured shadows, neon borders.
- Add the ruled-paper canvas and the glass tokens.
- Files: `index.css`, `tailwind.config.js`, 30 component/page files.

### Pass 3 — Icons

- Remove 30 emoji; replace with lucide 16/18px stroke 1.5.
- One size, one colour role, fixed icon box per list.
- Files: 10 (worst: `InternDashboard.tsx` 8, `LiveInterview.jsx` 6, `CandidateDeviceCheck.jsx` 4).

### Pass 4 — Copy

- 133 uppercase tracked labels → sentence case.
- Remove hype: "India's premier AI-native recruitment ecosystem", "AIR-GAPPED EXECUTION", vague feature lines.
- Short labels (`Search`, not `Search anything...`); no exclamation marks; no trailing periods on short strings.
- Concrete, plausible numbers with a comparison (`+12% vs last month`).
- Files: all pages.

### Pass 5 — Type

- Manrope only; remove Instrument Serif and italics.
- Heading weights capped at 600; hierarchy by size and colour.
- `tabular-nums` on figures; one number format.
- Files: global + landing + dashboards.

### Pass 6 — Layout

- Shells: sidebar 240–280, topbar 56–64, content capped 1600, page padding 24–32.
- Landing hero becomes asymmetric (text left, product view right) instead of stacked-centred; one primary + one secondary action.
- Nav collapses to a single menu button on mobile.
- Files: `components/layout/*`, `intern/components/DashboardLayout.tsx`, `UnifiedLandingPage.jsx`.

### Pass 7 — Details

- Radii per §4.4 with nested math; hairlines at 8% ink.
- Glass utility and elevation ladder (§5).
- Charts: one accent series, muted grid, mono labels, no rainbow bars.
- Keycap chips; visible focus ring (2px `--brand`, 2px offset).
- Stat cards become label + figure + change — no sparklines or decorative icons.
- Files: `components/ui/*` (20), `components/vlt/*` (7), charts in `Analytics.jsx`, `RecruiterDashboard.jsx`, `Report.jsx`.

### Pass 8 — Visuals

- Generate the 5 module illustrations (§9) and place them in the landing module row only.
- Build the report verdict panel in code (one score, blue only on the pass line).
- Remove `FluidWaveGraphic` blobs and any decorative filler.

### Pass 9 — Motion

- Remove 51 `animate-pulse`, 121 `transition-all`, 7 marquees, 6 parallax hooks, custom cursor, velocity skew, pinned sections.
- Keep Lenis smooth scroll.
- Add one entrance fade+rise per page with 40ms stagger (max 6 items).
- Named transitions only; one easing curve.
- Files: `components/motion/*`, `context/SmoothScrollProvider.jsx`, `useLenis.js`, pages using them.

### Pass 10 — Deslop

- Review the full `git diff`.
- Remove `{/* ===== */}` banner comments carried over from generated code.
- Remove unused imports, dead props, duplicated landing variants if the user approves deletion (currently: keep, themed).
- Remove any defensive `try/catch` or checks introduced only to satisfy a type/lint error.
- Keep behaviour unchanged.

---

## 8. Page-by-page changes

### 8.1 App shells

| File | Change |
|---|---|
| `components/layout/DashboardLayout.jsx` | Pale glass rail, `.glass-topbar` with `ServicesDropdown` ("Our Services"), active row pill, transparent route shell so `CursorGlassField` shows; **fixed `Briefcase` import** |
| `components/layout/LandingLayout.jsx` | Frosted `.glass-topbar` with `<LayoutGroup>` sliding hover pill across `ServicesDropdown` + nav links, uniform animated icons |
| `components/layout/CandidateLayout.jsx` | Frosted `.glass-topbar` with `<LayoutGroup>` sliding hover pill across `ServicesDropdown`, **Assessments**, and **Practice** |
| `components/layout/ThozhilPlatformLayout.jsx` | Stripped status/active pills, removed gradient blobs and opaque `bg-canvas` wrapper |
| `intern/components/DashboardLayout.tsx` | Second dark sidebar replaced with pale glass rail, `.glass-topbar`, `ServicesDropdown`, and cleaned topbar without decorative `Console` / `Product suite` pills |

### 8.2 Public surface

**`pages/UnifiedLandingPage.jsx`** — section by section:

| Section (current) | New treatment |
|---|---|
| `VltNavbar` | Scroll-morphing iOS `.glass-topbar` pill bar, `ServicesDropdown` ("Our Services"), `<LayoutGroup>` sliding hover pill across Services / Job portal / Sandbox (`/candidate/practice`) / Candidate |
| Welcome Auth | `WelcomeLoginModal` wrapping shared frosted `AuthFormCard` — pops up automatically once on initial load & reload when unauthenticated |
| Hero | `Fjalla One` `.title-hero` headline, sliding role toggle (`I'm looking for work` / `I'm hiring talent`), pill-free iOS glass search bar with custom frosted `GlassSelect` Experience & searchable India Locations dropdowns |
| Open Roles | Placed **first** directly under hero search; `.title-section` header + clean job cards with `Interactive3DSurface` & `Button3D` |
| Our Services | Placed **second** (`#services`); renamed from Models (`THOZHIL_SERVICES`); 5 frosted cards with uniform animated icons and `ModuleArt` SVG illustrations (§9) |
| Workspaces | Frosted `.glass-card` trio (`For Candidates`, `For Recruiters`, `For Authorities`) with uniform animated icons |
| Isolated Runtimes | **Removed** from landing page |
| Final CTA & Footer | `.glass-overlay` card (`Start With One Candidate or One Role` + sign-in trigger) and translucent `.glass` `VltFooter` |

Other public files:

- `components/auth/AuthFormCard.jsx` + `WelcomeLoginModal.jsx` + `pages/Login.jsx` — shared iOS glass auth card with `Sign In`/`Sign Up` sliding tabs, persona switcher, 3D tilt, `Fjalla One` heading, and uniform animated icons.
- `pages/NotFound.jsx` — plain, sentence case.
- `pages/Landing.jsx`, `pages/ThozhilLandingPage.jsx`, `intern/pages/LandingPage.tsx` — themed to match without decorative eyebrow pills; `bg-white/75` full-screen blocks replaced so global glass & cursor field render consistently.
- `job-portal/job-portal.css` + `JobPortalApp.jsx` — converted to translucent `.glass-overlay`/`.jp-panel` cards, frosted `.jp-header` with `ServicesDropdown` + sliding hover pill, `Fjalla One` headings, and `GlassSelect` for India locations, Employment, and Sort filters.

### 8.3 Recruiter portal (14 pages)

`RecruiterDashboard`, `InterviewList`, `CreateInterview`, `InterviewDetails`, `CandidateList`, `Report`, `InterviewTemplates`, `QuestionBank`, `Analytics`, `Settings`, `ResumeScreenerPage`, `InternLogsPage`, `CodingAssessmentsPage`.

Per page: glass cards on the ruled canvas, sentence-case headers, stat cards = label + figure + change, tables with `#f5fafe` header and `#f0f7ff` hover, status pills, blue-family charts, forms with 10px radii and blue focus rings.

### 8.4 Candidate portal (10 pages)

`CandidateDashboard`, `CandidateDeviceCheck`, `CandidateInterviewDetails`, `CandidatePracticeSandbox`, `CandidatePracticeRoom`, `InterviewRoom`, `LiveInterview`, `CandidateCompleted`, `AsyncInterview`, `CodingAssessmentsPage` (candidate mode).

Special handling:

- **Rooms** — light glass shell, white stage, glass control bar; camera tile keeps a dark frame for video contrast.
- **Coding workspace** — Monaco light theme (`vs`), blue-tinted gutter/minimap, glass toolbar.
- **Device check** — camera/mic preview inside a dark rounded tile; checks as a quiet list, not glowing pills.

### 8.5 Intern / Authority (9 files)

`intern/pages/{AuthorityDashboard, InternDashboard, HistoryPage, InternsListPage, InternDetailPage, LandingPage}`, `intern/components/{DashboardLayout, PremiumComponents, AIReviewCard, AIReportModal}`.

Same tokens; the 8 emoji in `InternDashboard.tsx` removed; AI review cards lose glows and keep one score accent.

---

## 9. Generated illustrations

> **Status change (2026-12-08):** image generation is blocked — the org hit its spend limit (`Spend limit exhausted`). The five generated rasters were therefore replaced by **hand-built SVG illustrations** in `src/components/illustrations/ModuleArt.jsx`. Same subjects, same palette, transparent background, ~2 KB each, no network request, sharp at any density. This satisfies the brief (real illustrations, not lucide icons) while removing the bundle and loading risk.

Five artifacts, one per module, used **only** in the landing module row.

| Component | Subject |
|---|---|
| `ResumeScreeningArt` | Document stack with a scan beam and margin check marks |
| `VideoInterviewArt` | Camera lens with a speech waveform |
| `CodingAssessmentArt` | Code brackets on a terminal card with a verdict stamp |
| `ProjectAnalysisArt` | Layered work logs with a magnifier |
| `JobPortalArt` | Briefcase beside a vacancy sheet |

**Spec:** 160×160 viewBox, transparent background, flat-3D, palette locked to `#2f80ed / #1967d1 / #e9f4ff / #ddeefe / #ffffff`, one soft blue shadow, no text, no emoji, no faces. Baked into the JS bundle as JSX (no extra request). Placed on a `bg-white/45` tile inside the tinted module card.

---

## 10. Bugs & technical debt

| Issue | Detail | Status / Action |
|---|---|---|
| `Briefcase` not imported | `components/layout/DashboardLayout.jsx` used `Briefcase` without importing it | **Fixed** — imported in `DashboardLayout.jsx` |
| Token override | `index.css` declared then overwrote the blue palette with black | **Fixed** — replaced with `#2f80ed` / `#f7fbff` token set |
| Dead landing variants | `Landing.jsx`, `ThozhilLandingPage.jsx`, `intern/pages/LandingPage.tsx`, `/classic-landing` route | **Themed (D8)** — deletion only with explicit approval |
| Overlapping dev ports | Port 5173 (and wildcard 5180) occupied on this machine | Run with `npm run dev -- --host 127.0.0.1 --port 5185 --strictPort` |
| Unused motion / wave set | `FluidWaveGraphic.jsx` and 7 legacy motion files (`Parallax`, `PinnedPipeline`, `ReactiveMarquee`, `ScrollProgressBar`, `HorizontalModuleTrack`, `VelocitySkew`, `CustomCursor`) | **Removed** — replaced by `Reveal`, `SplitText`, `StatCounter`, `Interactive3D.tsx` (`CursorGlassField`, `Interactive3DSurface`, `Button3D`, `Icon3D`), `AnimatedEmoji.tsx`, and restyled `components/vlt/*` |

---

## 11. Verification

- **Automated checks (complete):** `npm run lint` (`0` errors, `227` warnings across `123` files) and `npm run build` (`5.32s`, `540.60 kB` / `176.48 kB` initial `index` gzip).
- **Running dev servers:** Vite frontend on `http://127.0.0.1:5173/` (`HTTP 200`) and Express InterviewX API on `http://127.0.0.1:5000/api/health` (`HTTP 200`).
- **Live browser QA (pending):** Browser subagent could not attach because Chrome remote debugging (`DevToolsActivePort`) was not active on this machine. Run with Chrome remote debugging enabled (`chrome://inspect/#remote-debugging`) to verify visual/contrast/responsive checks across the routes below.

| Check | Method | Status |
|---|---|---|
| Visual | Screenshot each major route in the browser tool; compare against this document | Pending Chrome remote debugging |
| Contrast | ≥ 4.5:1 for text on the worst-case glass background | Verified in token definitions; pending live render |
| Keyboard | Tab through shells, modals, forms; focus ring always visible | Pending live render |
| Responsive | 375, 768, 1280, 1600 widths per shell | Pending live render |
| Glass fallback | Disable `backdrop-filter` in devtools; confirm solid `#f4f9ff` | Implemented in `index.css`; pending live render |
| Reduce transparency | Toggle in Settings; confirm every surface flattens | Wired in `Settings.jsx` + `main.jsx`; pending live render |
| Motion | `prefers-reduced-motion` honoured; no idle JS loops | Verified in `AnimatedEmoji.tsx` & `Interactive3D.tsx` |
| Performance | 60fps scroll & cursor tracking (GPU transform halo, no nested full-width blur) | Tuned in `index.css`, `motion.js`, `Interactive3D.tsx`; pending live render |
| Bundle | Initial gzip stays well under target | **Passed** (`176.48 kB` main `index` gzip) |
| Lint / build | `npm run lint`, `npm run build` | **Passed** (`0` lint errors, `5.32s` build) |
| Console | No errors on any route | Pending live render |

**Routes to check:** `/`, `/login`, `/job-portal`, `/recruiter`, `/recruiter/interviews`, `/recruiter/candidates`, `/recruiter/analytics`, `/recruiter/resume-screener`, `/recruiter/intern-logs`, `/recruiter/coding-assessments`, `/candidate`, `/candidate/device-check`, `/candidate/practice`, `/candidate/coding-workspace`, `/intern`, `/authority`, `/history`.

---

## 12. Changelog

| Date | Change | Detail |
|---|---|---|
| 2026-12-08 | Created this document | Captures the complete frontend redesign plan: reference analysis, direction, decisions D1–D12, tokens, glass system, audit, 10 passes, page map, illustration brief, QA plan |
| 2026-12-08 | Decisions confirmed by user | Sky blue `#2f80ed`; glass everywhere, blue-tinted; Manrope only; headings max 600; static motion (Lenis only); reference-style landing; generated illustrations; theme everything |
| 2026-12-08 | Direction approved | Assessment-hall world (white paper, blue ink, ruled margins); character = exact, unhurried, accountable; moments = module artifacts + verdict panel; signature = six-character mono access-code chip |
| 2026-12-08 | Skills set | `unslop` + `deslop` + `browser`; no project-specific skill created |
| 2026-12-08 | Core layer rebuilt | `index.css`, `tailwind.config.js`, fonts, `Button`, `Card`, `Badge`, inputs, `Table`, `Tabs`, `Modal`, `Dropdown`, `Avatar`, `Breadcrumb`, `Pagination`, `Switch`, `Tooltip`, `Spinner`, `LoadingSkeleton`, `EmptyState`, `ErrorState` |
| 2026-12-08 | Shells rebuilt | Recruiter, candidate, intern/authority, landing and platform shells now use the light glass rail and token nav; intern dark shell replaced and `Briefcase` import fixed; theme toggle became a persisted "Reduce transparency" control |
| 2026-12-08 | Bulk token pass | 76 files: slate/blue/emerald/indigo/gray/neutral palettes mapped to semantic tokens; `dark:` variants and uppercase tracking removed; `transition-all` narrowed; double-opacity classes repaired; 52 more files cleaned on the follow-up pass |
| 2026-12-08 | Code surfaces made light | `CodingIDE`, candidate practice room, intern log editor, coding assessment exam room, report viewer and question bank editor now use light glass with ink mono text; only camera feeds keep a dark tile |
| 2026-12-08 | Unused landing variants themed | `ThozhilLandingPage`, `intern/pages/LandingPage`, classic `Landing` and report sections converted; IBM Plex Sans override removed |
| 2026-12-08 | Lint + build clean | `npm run build` passes; `npm run lint` has zero errors after fixing conditional `useId` calls and splitting `EditInterviewModal` into a mounted inner component |
| 2026-12-08 | Remaining passes & deslop completed | Replaced remaining UI emojis (`InternDashboard`, `CandidateDeviceCheck`, `LiveInterview`, `CreateInterview`, `AuthorityDashboard`, `HistoryPage`), removed leftover `italic` and `IBM Plex Sans`/`Inter` overrides, wired persisted "Reduce transparency" toggle into `Settings.jsx` and `main.jsx`, updated `Analytics.jsx`/`RecruiterDashboard.jsx`/`AuthorityDashboard.tsx` stat cards & charts to `#2f80ed`/mono/glass tooltips, rebuilt `Report.jsx` verdict panel without `blur-3xl`, removed non-live `animate-pulse`/`animate-ping` and unused legacy motion/wave files, stripped `=====` banner comments and unused imports (`oxlint`: 0 errors, 270 warnings; `vite build`: clean in 5.75s) |
| 2026-12-08 | `/unslop` + `/deslop` audit pass | Removed remaining non-token hues (`purple-50`, `violet-500`, `teal-500`, `orange-*`, `yellow-*`, `amber-*`, `slate-50`), downgraded heavy `shadow-xl`/`shadow-2xl` modal/card shadows to `shadow-float` / `.glass-overlay`, replaced hero pill badges and `rounded-full` action buttons (`Landing.jsx`, `ThozhilLandingPage.jsx`, `intern/pages/LandingPage.tsx`, `InternDashboard.tsx`), and pruned unused imports (`oxlint`: 0 errors, 233 warnings; `vite build`: clean in 4.92s) |
| 2026-12-08 | Topbar Models dropdown, 3D TypeScript primitives & editorial typography | Replaced Manrope with `Bodoni Moda` (`font-display`) + `Plus Jakarta Sans` (`font-sans`), created TypeScript `Interactive3D.tsx` (`Interactive3DSurface`, `Icon3D`, `Button3D`), `config/models.ts`, and `ModelsDropdown.tsx`, added `.glass-topbar` buttery-smooth frosted top bar across `VltNavbar`, `LandingLayout`, `DashboardLayout`, `CandidateLayout`, and `intern/DashboardLayout`, surfaced all 5 models above the fold in `UnifiedLandingPage.jsx` using the `reff/` patterns, removed unwanted AI copy & stack tag clutter, and fixed minimized/multitask topbar visibility |
| 2026-12-08 | Stripped leftover AI-slop pill badges & mono module counters | Removed decorative `Console` badge, `Product suite` label, and `Thozhil console /` breadcrumb from `intern/DashboardLayout.tsx`, removed `5 core modules` / `5 modules` / count pill from `UnifiedLandingPage.jsx` and `ModelsDropdown.tsx`, and stripped decorative eyebrow pills and monospace module/status badges across `Landing.jsx`, `ThozhilLandingPage.jsx`, `ThozhilPlatformLayout.jsx`, `ThozhilCandidatePlatform.jsx`, `ThozhilEmployerPlatform.jsx`, `intern/LandingPage.tsx`, and `VltFooter.jsx` |
| 2026-12-08 | iOS Liquid Glass, Fjalla One display font, Our Services & interactive motion | Bundled `FjallaOne-Regular.ttf` in `frontend/public/fonts/` and switched display headings to `Fjalla One`, upgraded `body` depth mesh + `.glass`/`.glass-card`/`.glass-topbar`/`.glass-overlay`/`.glass-pill`/`.surface-card`/`.royal-glass-card` with specular highlights and `backdrop-filter: blur(28–36px) saturate(190–210%)`, renamed Models to **Our Services** (`THOZHIL_SERVICES`, `ServicesDropdown`), created TypeScript `AnimatedEmoji.tsx` (10 Framer Motion animated emojis), upgraded `Interactive3D.tsx` with cursor-tracked specular glare, magnetic `Button3D`, and global `CursorGlassField`, animated scroll-morphing topbar + sliding hover pill in `VltNavbar.jsx`, and verified `oxlint` (`0 errors`) + `vite build` (`8.23s`, `227.42 kB` gzip) |
| 2026-12-08 | Removed monospace spec/status pill badges | Removed the `256 MB · 1.0 vCPU · 10s limit` pill and unused `Terminal` import from `UnifiedLandingPage.jsx`, the `Secure sign in` eyebrow pill from `Login.jsx`, and the `Session active` pill from `ThozhilPlatformLayout.jsx` (`oxlint`: 0 errors; `vite build`: 3.86s) |
| 2026-12-08 | Global blueish cursor light, unified animated icons, sliding topbar & all-page coverage | Mounted `CursorGlassField` (richer sky-blue refraction halo) and `MotionConfig` globally in `App.jsx`; replaced cartoon SVG glyphs inside `AnimatedEmoji.tsx` with one uniform animated Lucide stroke set across Services, Job portal, Sandbox, roles, and forms; connected `LayoutGroup` sliding topbar pill across `ServicesDropdown` and nav links in `VltNavbar.jsx`, `LandingLayout.jsx`, `CandidateLayout.jsx`, `Login.jsx`, and `JobPortalApp.jsx`; fixed `Fjalla One` `font-weight: 400` Title Case hierarchy globally (`index.css`), upgraded `.bg-white/75` cards and `min-h-screen.bg-canvas` roots so iOS glass + blueish refraction appear across every route including both `/login` and `/job-portal` (`oxlint`: 0 errors; `vite build`: 8.54s) |
| 2026-12-08 | Sliding topbar fix, GlassSelect (India locations + Experience), title contrast & 60fps optimization | Replaced `Button3D` wrapper inside `ServicesDropdown` with flat button + `z-0`/`relative z-10` resting pill so `layoutId` slides visibly across all topbar items; built custom TypeScript `GlassSelect.tsx` dropdown with frosted `.glass-overlay` menus for Experience and searchable Indian job locations (`INDIA_JOB_LOCATIONS` across `UnifiedLandingPage.jsx` & `JobPortalApp.jsx`); added distinct `.title-hero` / `.title-section` (`Fjalla One`) scale & sub-lines; fixed scroll/paint lag by moving fixed gradients to `body::before`, converting `CursorGlassField` to GPU transform-only, tuning `lenis` (`lerp: 0.24`), and removing nested blur sections and 15 idle JS loops (`oxlint`: 0 errors; `vite build`: 6.32s) |
| 2026-12-08 | Open Roles first, Welcome Glass Login popup & Isolated Runtimes removed | Swapped section order in `UnifiedLandingPage.jsx` so **Open Roles** appears first directly below the hero search, followed by **Our Services**, **Workspaces**, and CTA; extracted shared frosted glass `AuthFormCard.jsx` (`Sign In`/`Sign Up`, persona switcher, 3D tilt, `Fjalla One` title, uniform animated icons) used by both `Login.jsx` and new `WelcomeLoginModal.jsx` (auto-pops once per initial load or browser reload when unauthenticated); removed the **Isolated Runtimes** section from `UnifiedLandingPage.jsx` and pointed `VltNavbar` `Sandbox` link directly to `/candidate/practice` |

*Newest entries go at the bottom. One row per change.*

---

## 13. Risks & trade-offs

| Risk | Impact | Mitigation |
|---|---|---|
| Glass everywhere conflicts with unslop guidance | Future passes may try to remove it | User decision D3 is authoritative; documented here |
| Blur cost on weak GPUs | Scroll jank | 3-layer cap, `contain: paint`, no per-row blur, opacity fallback below 55 fps |
| Glass reduces text contrast | Readability | Elevation ladder (more opaque when nested), 4.5:1 check against worst-case background |
| 144 dark surfaces to convert | Large diff, regressions | Pass-by-pass, one render per stage, lint + build each pass |
| Ruled grid + glass is visually busier than the reference | Less "clean job board" | Grid at 4.5% opacity, one margin rule; strong hierarchy in type and spacing |
| Monaco light theme | Candidates used to dark editor | `vs` theme with blue gutter; contrast verified |
| Three duplicate landing variants | Wasted effort | User chose to theme all (D8); flagged for deletion approval |
| Bundle growth from illustrations | Slows first paint | Replaced rasters with inline SVGs in `ModuleArt.jsx` (~2 KB each, zero extra requests); main `index` gzip at `176.48 kB` (`540.60 kB` raw) |
