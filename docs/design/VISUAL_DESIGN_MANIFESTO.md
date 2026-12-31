# Visual Design Manifesto — Al-Ilmu Wat-Taqwa Islamic Foundation

**Version:** 1.0 · **Date:** 31 December 2026 · **Status:** Implemented in `design/master-redesign`

> *مؤسسة العلم والتقوى الإسلامية* — **Acquisition of Knowledge Before Implementation.**
> *Makarantar Musulunci da ilimi da aiki da shi.*

---

## 0. References studied (principles, never copied)

| Reference | What was studied | What we take / what we reject |
| --- | --- | --- |
| University of Oxford | Restrained editorial hierarchy, serious display type, plain-spoken information architecture, no decorative gradient banners | Take: typographic confidence, calm whitespace, direct copy. Reject: dense news-led homepage. |
| Aga Khan University | Clear programme taxonomy, disciplined modular grids, institutional warmth through spacing rather than ornament | Take: structured wayfinding and section rhythm. Reject: corporate hero carousels. |
| IIIT Hyderabad | Bold editorial display statements with deliberate line breaks and firm section separation | Take: composition-as-hierarchy. Reject: oversized type without scale discipline. |
| Islamic manuscript & archival design | Marginalia, rule lines, folio framing, geometric line-work derived from repetition | Take: the "scholarly folio" motif, hairline rules, numbered section indices, arch geometry. Reject: ornate gold, arabesque wallpaper, pseudo-calligraphic graphics. |

**No institution's identity, photography, colours or layout are copied.** Everything below belongs to Al-Ilmu Wat-Taqwa and is derived from its badge, its motto, and its three verified programmes.

---

## A. Institutional personality

The site speaks as a **scholarly, warm, disciplined foundation** — not a startup, not a brochure template.

| Trait | How it appears |
| --- | --- |
| Knowledge | Editorial scale, a numbered "folio" index (`01 / 02 / 03`), clear typographic hierarchy, trilingual motto plaque. |
| Islamic identity | The original crest as theprimary visual emblem; geometric arch line-work; Amiri naskh for Arabic; green as a secondary structural colour, never decoration. |
| Academic ambition | Structured progression from Nursery → Primary → JSS; mature dark-slate composition for JSS; precise tabular calendar and weekly rhythm. |
| Good character & discipline | Hairline grids, aligned baselines, restrained motion, zero clutter, explicit adab/taqwa language tied to the motto. |
| Warmth & trust | Warm parchment `#F7F5F0`, terracotta reserved for Nursery only, plain truthful labels for every placeholder, no invented statistics or testimonials. |
| Intellectual development | "Knowledge before implementation" is treated as a sequence the layout itself performs: read → understand → act (click into programmes, admissions, contact). |

**Voice:** short, concrete, honest. Never "world-class", "leading", "proven results", or "since 19xx". Where the school has not supplied a fact, the interface says so plainly.

---

## B. Colour system (exact HEX)

A restrained six-role system. No random gradients, no glowing blobs, no excessive gold, no glassmorphism on the public site.

| Role | HEX | Use | Contrast note |
| --- | --- | --- | --- |
| **Parchment** (primary canvas) | `#F7F5F0` | Main homepage background | Warm, low-glare on cheap Android screens |
| **Paper** (surface) | `#FFFFFF` | Editorial panels, tabs, form/FAQ surfaces | 15.8:1 against Ink |
| **Ink** | `#17212B` | Headings, body copy on light | ≥ 14:1 on Paper / Parchment |
| **Ink muted** | `#485561` | Secondary copy, captions, metadata | ≥ 7:1 on Paper / Parchment |
| **Rule** | `#DED9CE` | 1px hairlines, grid dividers, borders | Structural, never text |
| **Foundation deep** | `#162B32` | Hero band, footer, JSS stage panel | Deep evergreen-slate; Parchment ink on it is ≥ 12:1 |
| **Recitation deep** | `#103A34` | Tahfiz section band | Distinct from Foundation deep; slightly greener |
| **Scholarly sky** | `#0B6E99` | Western programme accent, links, active states | ≥ 5.4:1 on Paper; white text on it ≥ 5.4:1 |
| **Sky wash** | `#E8F3F8` | Western tint surfaces | Ink on it ≥ 13:1 |
| **Taqwa green** | `#1E6B4F` | Islamiyya accent, primary Admission CTA | ≥ 6.1:1 on Paper; white text on it ≥ 6.1:1 |
| **Green wash** | `#E7F2EC` | Islamiyya tint surfaces | Ink on it ≥ 13:1 |
| **Nursery terracotta** | `#B55236` | Nursery stage only (warmth/playfulness) | White text ≥ 5.2:1; Ink on `#FBEDE7` ≥ 12:1 |
| **Terracotta wash** | `#FBEDE7` | Nursery stage panel | — |
| **Crest brass** | `#B08A4A` | 1px crest frame rule ONLY | Decorative line only, never body text |

On dark bands (`#162B32`, `#103A34`): primary text `#F7F5F0`, secondary text `#CAD6D3`, accent text `#9AD1EA` (sky) or `#A8D8BF` (green). No light `#FFFFFF` body text at low opacity.

---

## C. Typography

Loaded from Google Fonts with `display=swap`, `preconnect` to both origins, limited weights only. System fallbacks keep text visible on slow connections.

| Role | Latin / Hausa | Arabic | Weights | Sizes (desktop → mobile) | Line height |
| --- | --- | --- | --- | --- | --- |
| Display / editorial headline | **Newsreader** (serif, optical editorial voice) | **Amiri** (naskh) | 400, 500, 600 | Hero 64 → 36px; section 44 → 28px | 1.06 / 1.14 |
| UI / navigation / labels | **Plus Jakarta Sans** | **Noto Naskh Arabic** | 500, 600, 700 | Nav 14px, buttons 14–15px, eyebrow 11px uppercase tracking 0.16em | 1.4 |
| Body | **Inter** | **Noto Naskh Arabic** | 400, 500, 600 | 16px / 15px; small print 13px | 1.68 / 1.6 |
| Numerals / folio index | **Newsreader** tabular | Amiri | 500 | 13px index, 56–88px stage numerals | 1 |

**Rules**
- Display headlines use tight tracking `-0.025em` in LTR; Arabic uses `letter-spacing: 0` and slightly larger line height (`1.5`) so naskh descenders never collide.
- `text-wrap: balance` on headings; `max-width: 22ch`–`34ch` for display lines to prevent awkward orphan words.
- Maximum 2 type families visible in any one composition (plus their Arabic counterparts when Arabic is active).
- Hausa uses the Latin stack with full Hausa diacritic coverage (`ɓ`, `ɗ`, `ƙ`, `ƴ`, `’`); no Latin-only fallback that drops glyphs.

---

## D. Layout system

| Token | Value |
| --- | --- |
| Content max width | `1200px` (`max-w-[1200px]`) |
| Reading column | `62ch` max |
| Horizontal gutter | `20px` mobile · `32px` tablet · `48px` desktop |
| Section vertical rhythm | `72px` mobile · `96px` tablet · `120px` desktop |
| Hairline rule | `1px solid #DED9CE`; no drop shadows on light sections |
| Corner radius | `2px`–`4px` on editorial panels, `0` on rules and tabs, `999px` only on the language pill and step numbers |
| Breakpoints | `375px`, `390px` (mobile); `768px` (tablet); `1440px` (desktop); `lg: 1024px` |
| Grid | 12-column desktop, 6-column tablet, 4-column mobile; deliberate asymmetry (7/5, 8/4, 5/7) instead of uniform 3-up card rows |
| Image/panel ratios | Badge folio `4:5`; photographic placeholder tiles `4:3` and `3:2`; programme panels fluid by content |

**Logical-direction discipline:** all spacing and alignment use CSS logical properties or Tailwind logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`) so Arabic RTL mirrors the entire composition — not just text alignment. Arrows flip with `[dir="rtl"]`.

---

## E. Programme-specific identities

The three programmes are **three distinct compositions** under one institutional umbrella. They share the 1px rule language, the parchment/paper surfaces, and the crest — nothing else is cloned.

### 1. Western Education — "The Scholarly Ladder" (`#western`)
- **Surface:** Paper `#FFFFFF` on Parchment, ruled with Scholarly sky `#0B6E99` hairlines.
- **Composition:** A left vertical index rail (`01 · Conventional Education`) beside an interactive **three-stage tab panel**. Tabs: *Nursery · Primary · JSS 1–3*. No three-equal-cards row.
- **Nursery** — warm Terracotta `#B55236` + `#FBEDE7`; soft arched panel frame, gentle oversized display numeral `01`, playful dot/letter markers; copy about early letters, numbers, play and adab.
- **Primary** — Scholarly sky `#0B6E99` + `#E8F3F8`; ruled "exercise-book" horizontal lines behind a numbered sequence (read · write · count · enquire); exploratory and structured.
- **Junior Secondary (JSS 1–3)** — Foundation deep `#162B32` with Parchment type and a single sky rule; mature serif display numeral `03`, crisp two-column text and a "no SSS advertised" truthful scope note; intellectually ambitious.
- **Interaction:** ARIA tablist with arrow-key navigation; panel swap is a quiet 180ms opacity/translate transition, disabled under reduced motion.

### 2. Islamiyya — "The Two Divisions" (`#islamiyya`)
- **Surface:** Green wash `#E7F2EC` with Taqwa green `#1E6B4F` rules and a deep-green Arabic calligraphic header.
- **Composition:** An editorial **diptych** split by a single vertical rule (horizontal on mobile), topped by a large Amiri heading `القسم الابتدائي · القسم المتوسط`. Two arches drawn as simple CSS/SVG outlines frame the two strict divisions — visually enforcing that categories are never mixed.
- **Copy:** names preserved exactly — `Islamiyyah for Ummahaat`, `Al-Mutawassit`, `Tarbiyyah Wat Tasfiyyah`, `Islamiyyat`; Islamic learning, understanding, character and adab. Two-column editorial typography, not cards.
- **Interaction:** hovering/focusing a division deepens its green rule and lifts the Arabic naskh label by 2px; no bouncing.

### 3. Tahfiz — "The Circle of Recitation" (`#tahfiz`)
- **Surface:** Recitation deep `#103A34`, the only full-bleed dark programme band.
- **Composition:** Centred contemplative layout — a fine-line concentric geometric medallion in Parchment at 12% opacity (SVG, ~2 KB, meaningful: the circle of revision and recitation), large Amiri `التحفيظ`, a single short editorial statement on memorisation, recitation, Tajwid and spiritual development, and a horizontal three-beat rhythm line (*hifz · muraja'ah · tilawah*). Generous whitespace; no cards, no icons.
- **Interaction:** slow, optional 24s rotation of the outer medallion ring, completely disabled under `prefers-reduced-motion`.

---

## F. Complete homepage art direction (section by section)

| # | Section | Composition & visual storytelling |
| --- | --- | --- |
| 00 | **Header & navigation** | Two-tier on desktop: a 32px `Rule`-bottomed utility strip carrying the Arabic name in Amiri + location line + `EN · HA · عربي` language switcher; below, an 76px sticky Paper bar with the official badge (48px, `object-contain` inside a thin brass-ruled white frame), full English name, and navigation: `About`, `Programmes` (with three direct programme links in a dropdown: Western / Islamiyya / Tahfiz), `Philosophy`, `Calendar`, `Admissions`, `Contact`, plus `Portal Login`. Mobile: single 64px bar with badge, compact language switcher and hamburger; drawer is a full-height Paper sheet with numbered links and programme sub-links. No dark-mode toggle on the public site. |
| 01 | **Hero** | Asymmetric 7/5 split on Foundation deep `#162B32`, no gradient, no fake photograph. Left: eyebrow `مؤسسة العلم والتقوى الإسلامية` in Amiri, a Newsreader display statement built from the exact motto — **"Acquisition of Knowledge Before Implementation."** — plus a one-sentence truthful description of the three programmes, and two CTAs (`Explore Programmes` sky, `Admissions` outlined). Right: a **scholarly folio** — a Parchment `#F7F5F0` panel framed by a 1px brass rule with the official badge large at centre, Arabic motto `العلم قبل العمل` in Amiri beneath, and a thin footer strip carrying `No. 24 Ahmadu Chanchangi Road · Kinkinau · Kaduna South`. At the bottom of the hero, a single hairline divider with three plain verified facts (3 programmes · Nursery–JSS 1–3 · Session 2026/2027), not glass pills. Transition into Section 02 is a clean cut from deep to parchment. |
| 02 | **Institutional introduction** | Parchment. Left 4-column numbered rail (`01 — The Foundation`), right 8-column editorial essay: exact English name, verified location, and the fact that Western Education, Islamiyya and Tahfiz are taught side by side. Beneath the essay, a **trilingual motto plaque** with three ruled rows — English in Newsreader, Hausa in Inter, Arabic in Amiri — forming the site's identity anchor. |
| 03 | **Philosophy** | Paper band with a single top hairline. Large display statement derived strictly from the motto: *"Knowledge first. Then practice."* followed by three numbered columns (no icon cards): `01 Knowledge`, `02 Implementation`, `03 Character`, each 2–3 sentences tied to the programmes. Large Newsreader numerals, small uppercase labels, hairline separators. |
| 04 | **Mission, vision & values** | Quiet Parchment interlude. Left: "Purpose" editorial paragraph grounded in the motto and the verified three-programme structure. Right: a clearly marked administration placeholder panel — *"Formal mission and vision statements will be published here once confirmed by the school administration."* Below, a compact values row (`Knowledge · Adab · Discipline · Faith`) as typographic terms separated by hairlines, not badges. |
| 05 | **Programme presentations** | Three separately anchored sections (`#western`, `#islamiyya`, `#tahfiz`), each introduced by a numbered folio header and built with the distinct compositions in Section E. Jump links in the navigation and hero land directly on them. |
| 06 | **Learning experiences / weekly rhythm** | Parchment. An **editorial 7-day ledger** (not cards): days run across the top, with two colour-coded horizontal bands — Scholarly sky for Western, Taqwa green for Tahfiz/Islamiyya — showing the verified weekly pattern (Mon–Wed Western; Thu Western + Tahfiz; Fri Western only; Sat–Sun Tahfiz opens the day + Islamiyya only). On mobile, it becomes a vertical ruled list. Caption notes that detailed timetables are published by the school administration. |
| 07 | **Student development** | Paper. A single horizontal "continuum" diagram in three typographic beats — *First letters* (Nursery) → *Core subjects & adab* (Primary / JSS) → *Memorisation & recitation* (Tahfiz / Islamiyya) — connected by a 1px sky-to-green rule. Describes educational scope only; no claimed outcomes or statistics. |
| 08 | **School activities & photographic placeholders** | Parchment. A deliberately asymmetric 2+1 editorial plate layout (one wide `3:2` plate, two `4:3` plates) with fine outlined frames, `PHOTO PLACEHOLDER` labels and honest captions (Classrooms · Islamiyya & Tahfiz · School life). No stock imagery, no fake photographs of pupils. |
| 09 | **Academic information (calendar)** | Paper. A ruled two-column **ledger** headed `2026/2027 Session`, with rows for First Term, Second Term, Third Term, Midterm Break, Examinations, Resumption & Closing. Each row's date column reads `To be confirmed by school administration` — no invented dates. |
| 10 | **Admissions** | Foundation deep `#162B32` editorial band. Left: a large display invitation and a four-step numbered vertical rail (*Discover · Inquire · Verify with the school · Enrol*). Right: a Paper contact card with the identified placeholder phone/email, address, and a clear note that requirements and dates are published by the school administration. CTA scrolls to `#contact`. |
| 11 | **Frequently asked questions** | Parchment. Two-column editorial layout: left sticky heading + short note; right an accessible accordion (`<button aria-expanded>` + panel) with truthful answers on levels, SSS, the three programmes, Islamiyya division separation, location, and calendar publication. |
| 12 | **Contact** | Paper. Large display address in Newsreader — `No. 24 Ahmadu Chanchangi Road, Kinkinau, Kaduna South, Kaduna State, Nigeria` — beside a ruled column of clearly labelled placeholder contact details and a `Portal Login` link for authorised school users. |
| 13 | **Footer** | Foundation deep `#162B32`, four asymmetric columns: (1) badge + full English/Arabic/Hausa identity, (2) programme index with direct anchors, (3) quick links + Portal Login, (4) address + editable `CONTACT` placeholders. Bottom hairline with copyright and explicitly marked placeholder Privacy/Terms links. |

**Transitions:** alternating Parchment / Paper / Foundation deep / Recitation deep creates a deliberate cadence without gradient fades. Every section begins with a 1px rule and a numbered folio label; no section repeats another's composition.

---

## G. Interaction & motion rules

- **Purposeful only:** programme stage tabs, FAQ accordion, language switcher, mobile drawer, smooth in-page anchors, hover underline/rule emphasis, and a subtle `IntersectionObserver` reveal (`opacity 0 → 1`, `translateY 10px → 0`, 420ms ease-out).
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` removes all transforms, rotations, and transitions; JS reveal skips observation and renders everything visible immediately; `scrollToSection` uses `behavior: 'auto'`.
- **No** parallax, scroll-jacking, auto-play carousels, count-up statistics, confetti, or decorative blurs.

## H. Multilingual & RTL rules

- Complete `en`, `ha`, `ar` dictionaries in `src/i18n/dictionaries.js`; state in `LanguageContext` persisted as `localStorage['aiwt_lang']`, default `en`.
- On public routes and `/login`, `<html lang>` and `<html dir>` follow the active language (`rtl` for Arabic). The authenticated dashboard root explicitly sets `dir="ltr"` so its existing tested layout and per-field Arabic RTL remain intact.
- Every public component reads copy via `useT()`; Arabic strings also carry `lang="ar" dir="rtl"` where embedded inside another language.
- All layout spacing uses logical properties so Arabic mirrors the whole composition: nav order, hero 7/5 split, tab rail, diptych, ledger, footer columns, and arrow icon direction.
- Fonts: Amiri for Arabic display, Noto Naskh Arabic for Arabic body, with `line-height: 1.5` and zero letter-spacing.

## I. Performance budget

- **Zero new npm dependencies**, zero external images, zero canvas/video.
- Single optimised badge PNG (103 KB) reused across navbar, hero folio and footer; browser caches it once.
- Four Google Font families with `display=swap` and limited weights; system fallback stack if offline.
- Inline SVG line-work < 3 KB total.
- Target: no layout shift (explicit width/height on badge), no horizontal overflow at 375px, first paint driven by CSS only.
