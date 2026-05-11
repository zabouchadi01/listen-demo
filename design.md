# Listen design system

Pulled from listenlabs.ai (Framer-built site). Tokens are extracted from the live CSS, not guessed.

## Color palette

| Token | Value | Use |
|---|---|---|
| `bg` | `#FFFFFF` | Primary background, everywhere |
| `bg-soft` | `#F7F7F7` | Section/card background, secondary surface |
| `bg-softer` | `#F9F9F9` | Subtle alternation |
| `fg` | `#000000` | Primary text, high contrast (no compromise) |
| `fg-muted` | `rgba(0,0,0,0.5)` | Secondary text, the "second half" of two-tone headlines |
| `fg-subtle` | `#989898` / `rgb(128,128,128)` | Tertiary, captions |
| `border` | `#E8E8E8` / `#EBEBEB` | Hairlines, dividers |
| **`accent`** | **`#0021CC`** | **Signature Listen blue. Single, decisive accent.** |
| `accent-glow` | `rgba(0, 34, 255, 0.25)` | Subtle blue halo, used sparingly |
| `warm` | `#FFE5B5` | Cream highlight, optional |
| `gold` | `rgb(255, 185, 46)` | Accent yellow, optional |

**The whole system runs on white + black + one blue.** That's the discipline. Don't add more.

## Typography

Three real fonts loaded:
- **Familjen Grotesk** — display/marketing headlines (the "wow" type). Geometric sans, slightly quirky. Free on Google Fonts.
- **Plain** — used for hero headlines on listenlabs.ai. Commercial license. **Substitute Inter or Familjen Grotesk for our use** — we don't need to pay for Plain.
- **Inter** — body, UI text, the workhorse.
- **Fragment Mono** — eyebrow labels, timestamps, tags. Distinctive monospace. Free on Google Fonts.

### Type scale (extracted)

`8 · 10 · 12 · 13 · 14 · 15 · 16 · 18 · 20 · 24 · 28 · 32 · 38 · 40 · 48 · 54 · 56 · 60 · 64 · 80 · 88` (px)

### Display headline rules (the brand signature)

- `font-size: 48px` (mobile), `64–88px` (desktop hero)
- `letter-spacing: -0.04em` (tight, always)
- `line-height: 100%` (tight, always)
- `font-weight: 400` (regular weight at large sizes — they don't bold their headlines)
- **Two-tone treatment**: first phrase in `#000`, second phrase in `rgba(0,0,0,0.5)`. Example: "Customer research, *streamlined*" — "streamlined" at 50% black.

### Body

- 14–16px, weight 400, color `#000`
- Line-height 140–160%

### Eyebrow / label

- 10–12px, **Fragment Mono**, uppercase, letter-spacing wide (~0.05em)
- Used for "01 Create your study", section labels, status pills

## Border radius

`0 · 8px · 12px · 16px · 40px · 50px · 50%`

- `8px` — small elements (chips, image thumbnails)
- `12–16px` — cards, surfaces (default)
- `40–50px` — buttons (full pill)
- `50%` — icon buttons, video play controls

## Shadows

Two used:
- **Soft layered** (cards): heavily attenuated multi-layer, fades over ~90px. Recipe: `0 2px 9px rgba(0,0,0,0.05), 0 8px 17px rgba(0,0,0,0.04), 0 18px 23px rgba(0,0,0,0.03)`
- **Lifted** (modals/CTAs): `box-shadow: 8px 24px 40px 8px rgba(0,0,0,0.12)`

## Buttons

- **Primary CTA**: black background `#000`, white text, `border-radius: 50px` (pill), padding `12–14px 20–24px`, font weight 500, font-size 14–15px
- **Accent CTA** (sparingly): `#0021CC` background, white text, same shape
- **Secondary / link**: black text, underline on hover only, no chrome
- Hover: subtle opacity shift, no color change
- Icon-only buttons: 50% radius, 36–40px square

## Layout & rhythm

- Generous negative space — sections breathe
- Section vertical padding: 80–120px (desktop), 48–64px (mobile)
- Cards: 24–32px internal padding
- Container max-width: ~1200px (desktop), full-bleed on mobile
- Hero: text on left, video/imagery on right (or stacked on mobile)

## Visual treatments

- **Video tiles**: muted, looping, autoplay, 12px radius, occupy hero real estate
- **Two-tone headlines**: the killer move (see Typography)
- **No gradients**: site is pure flat
- **Quote cards**: light gray surface (`#F7F7F7`), big quote in regular weight, attribution below
- **Numbered process** (01, 02, 03, 04): Fragment Mono label on top, headline below

## Voice & tone

Confident, direct, benefit-led. No hedging, no jargon, no marketing fluff. They lead with the outcome.

**Headlines pulled live from the site:**
- "Customer research, *streamlined*"
- "The AI-first research platform"
- "Get closer to your customer"
- "Understand what your users want, and why. Fast."
- "Go from first question to comprehensive report in hours, not weeks."
- "See Listen in Action"

**Customer quotes (note the cadence — short, punchy, value-led):**
- "We were able to collect user stories within a day. Our leadership team was very thrilled."
- "Listen compresses hours of work into minutes."
- "Our customers have the answers, and listening to them is really the key to unlocking the next phases of growth."

**Tone rules for our demo:**
- Imperative or declarative, never apologetic
- Short. Cut adverbs.
- One emphasis per sentence
- "Fast" / "in seconds" / "in minutes" — speed is a brand value

---

## Recipe for our app

Apply only what serves a mobile voice-capture demo. Don't blindly copy the marketing site — our context is a tool, not a landing page.

### Keep (high-impact, low-effort)

1. **Pure white background, pure black text.** Already there — don't drift.
2. **Familjen Grotesk for the app title** ("Listen" header) and any hero text. Tight tracking (-0.04em).
3. **Fragment Mono for labels**: timestamps, note IDs, theme pills, "X notes" counter. This is the most distinctive Listen tactile detail and easy to apply.
4. **Two-tone treatment** on the home screen idle copy: e.g., "Tap to record. *Your thought becomes searchable.*" — second half at 50% black.
5. **Pill buttons** (`rounded-full`) instead of `rounded-xl` on the primary CTA (search/ask button). Black bg, white text.
6. **`#0021CC` as the single accent.** Replace the current red record button with this saturated Listen blue. The recording state can use a softer red still, but the "indexed/searchable" affirmations and primary CTAs become Listen blue.
7. **Soft layered card shadow** on note cards instead of plain border — adds polish without noise.
8. **Inter as the body font** (already system-default-ish; explicitly load Inter via `next/font` for crispness).

### Skip (wrong context)

- Long-form marketing sections, big hero videos, customer logo strips — irrelevant for a tool UI
- Numbered process steps — not a feature of our flow
- 80–120px section padding — too much for a 440px mobile shell. Stick to 16–24px.

### Concrete swap list

| Current | Listen-aligned |
|---|---|
| `bg-red-500` record button | Keep red while *recording* (intuitive); idle state could be `#0021CC` blue |
| `text-green-600` "Saved · indexed" | `#0021CC` blue, Fragment Mono, uppercase |
| Theme pill (`bg-neutral-100 text-neutral-600`) | `bg-[#F7F7F7] text-black` Fragment Mono uppercase |
| `text-red-500` active tab | `text-[#0021CC]` |
| Citation chip (`border-neutral-300`) | Fragment Mono numbers, `bg-[#F7F7F7]`, pill (`rounded-full`) |
| `bg-neutral-900` answer card (Ask mode) | `bg-black` with `rounded-2xl` and the soft layered shadow |
| `font-mono` (default monospace) | `font-mono` mapped to Fragment Mono via `next/font/google` |

---

## Implementation pointer

In `app/layout.tsx`, swap the system font stack for explicit `next/font/google` loads:

```ts
import { Familjen_Grotesk, Fragment_Mono, Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const fragmentMono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });
```

Then wire variables into Tailwind in `globals.css`:

```css
@theme inline {
  --font-sans: var(--font-inter);
  --font-display: var(--font-display);
  --font-mono: var(--font-mono);
  --color-accent: #0021cc;
  --color-bg-soft: #f7f7f7;
}
```

That gives us `font-sans`, `font-display`, `font-mono`, `text-accent`, `bg-bg-soft` as Tailwind utilities.
