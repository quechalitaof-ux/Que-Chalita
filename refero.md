# Airbnb — Style Reference
> Quiet white gallery wall with one coral-red bookmark

**Theme:** light

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Airbnb operates on a white-canvas, photograph-first vocabulary: nearly every screen is a quiet monochrome frame that lets full-bleem property imagery carry the experience, with a single saturated coral-red accent (Rausch) as the only chromatic punctuation for action. Typography is set in a custom geometric sans (Airbnb Cereal VF) at mostly small, confident sizes — 14px body, 16px UI, 22–28px section titles — with tight negative tracking and generous line-height that keeps dense listing cards readable. The interface is flat, borderless, and rounded: 12–14px radii on cards and controls, pill-shaped circular buttons, and soft layered shadows only for elevated overlays like the search bar. Everything else — cards, list items, links — relies on whitespace and hairlines rather than chrome.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Rausch | `#ff385c` | `--color-rausch` | Red decorative accent for icons, marks, and small graphic details. Do not promote it to the primary CTA color |
| Rausch 600 | `#e00b41` | `--color-rausch-600` | Pressed and dark-state variant of Rausch for hover/active surfaces of the brand accent |
| Hof | `#222222` | `--color-hof` | Primary text, body copy, headings, icon strokes, and inverse backgrounds — a near-black neutral that anchors the entire achromatic system |
| Foggy | `#6a6a6a` | `--color-foggy` | Secondary text, muted labels, helper copy, disabled icon fills, and subdued metadata beneath card titles |
| Grey 500 | `#c1c1c1` | `--color-grey-500` | Disabled text, placeholder text in inputs, and muted icon strokes where state de-emphasis is required |
| Bebe | `#ebebeb` | `--color-bebe` | Hairline borders, input underlines, dividers between list rows, and subtle separator lines |
| Deco | `#dddddd` | `--color-deco` | Card surface backgrounds for muted containers, skeleton placeholders, and disabled card states |
| Faint | `#f7f7f7` | `--color-faint` | Page canvas background, footer surface, and hover state for interactive surfaces — the soft off-white that sets the page apart from pure white cards |
| White | `#ffffff` | `--color-white` | Elevated card surfaces, input fields, modals, and the primary surface against the off-white canvas |

## Tokens — Typography

### Airbnb Cereal VF — Custom geometric sans designed for Airbnb. Body at 14px/400 carries most content; UI labels at 16px/500; section headings step up through 20px/600, 22px/500 with tight -0.02em tracking, and 28px/700 for page-level titles. Negative tracking tightens as size increases, a hallmark of geometric sans at display sizes. Activates the 'salt' alternate glyph feature. · `--font-airbnb-cereal-vf`
- **Substitute:** Circular, Inter, or DM Sans
- **Weights:** 400, 500, 600, 700
- **Sizes:** 11px, 12px, 13px, 14px, 16px, 20px, 21px, 22px, 28px
- **Line height:** 1.18–1.43
- **Letter spacing:** Display 22px: -0.0200em; body 20px: -0.0090em; all other sizes: normal
- **OpenType features:** `"salt" on`
- **Role:** Custom geometric sans designed for Airbnb. Body at 14px/400 carries most content; UI labels at 16px/500; section headings step up through 20px/600, 22px/500 with tight -0.02em tracking, and 28px/700 for page-level titles. Negative tracking tightens as size increases, a hallmark of geometric sans at display sizes. Activates the 'salt' alternate glyph feature.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 11px | 1.18 | 0px | `--text-caption` |
| ui | — | — | 16px | 1.25 | 0px | `--text-ui` |
| subheading | — | — | 20px | 1.2 | -0.18px | `--text-subheading` |
| heading-sm | — | — | 22px | 1.18 | -0.44px | `--text-heading-sm` |
| heading | — | — | 28px | 1.43 | 0px | `--text-heading` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** compact

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 32 | 32px | `--spacing-32` |
| 40 | 40px | `--spacing-40` |
| 44 | 44px | `--spacing-44` |
| 48 | 48px | `--spacing-48` |

### Border Radius

| Element | Value |
|---------|-------|
| cards | 12px |
| badges | 9999px |
| inputs | 8px |
| avatars | 9999px |
| buttons | 9999px |
| search-bar | 9999px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| subtle | `rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) ...` | `--shadow-subtle` |

### Layout

- **Page max-width:** 1440px
- **Section gap:** 48px
- **Card padding:** 12px
- **Element gap:** 12px

## Components

### Search Bar (Floating Capsule)
**Role:** Primary global search input — the signature element of the homepage

Full-width rounded capsule (border-radius: 9999px), white surface (#ffffff), three segmented fields (Where, When, Who) separated by vertical dividers, 16px/500 labels with 14px/400 placeholder text in #6a6a6a. Surrounded by a layered shadow stack at 0/2/4/8px with decreasing opacity. Right-aligned circular submit button in Rausch (#ff385c), 48px diameter, white search icon, white-on-coral hover state. Container max-width approximately 880px, centered.

### Property Listing Card
**Role:** Repeating content card in horizontal scroll rows

Rounded container at 12–14px radius, no border, white or transparent background. Image area is the full card width at roughly 1:1 aspect with 12px radius, overflowing slightly with the heart wishlist icon in the top-right corner. Title below in 14px/500 #222222, truncated to one line. Metadata line (host type, dates) in 14px/400 #6a6a6a. Price line in 14px/400 #222222 with the price in 14px/600 #222222. No padding between image and text — they share a 12px gutter.

### Guest Favorite Badge
**Role:** Trust badge overlay on listing images

Small white pill (border-radius: 9999px), white #ffffff background, 12px/600 text in #222222, positioned in the top-left of listing card images. Padding approximately 6px 12px. Subtle shadow to separate from the photograph.

### Wishlist Heart Button
**Role:** Save/favorite toggle on listing cards

Circular transparent button (border-radius: 9999px), no background fill, positioned absolute top-right of card image. Heart icon stroke in white when inactive, fill in Rausch (#ff385c) when active. 48px touch target, icon centered at approximately 20px.

### Top Navigation Bar
**Role:** Primary site navigation

Fixed top bar on white background, 80px height. Left: Airbnb logo in Rausch (#ff385c). Center: tab navigation (All, Homes, Experiences, Services) with icon + label pairs in 16px/500, active tab underlined with a 2px black (#222222) bar, inactive tabs in #6a6a6a. Right: 'Become a host' link in 14px/500 #222222, language globe icon, and hamburger menu button (circular, 40px, #f7f7f7 background).

### Circular Nav Button
**Role:** Icon-only navigation control for category tabs

Perfectly round button (border-radius: 9999px), 40px diameter, #f7f7f7 background. Icon stroke in #222222 at 16px. Hover lifts to #ebebeb. Used for the hamburger menu and language selector in the top-right.

### Pill Navigation Tab
**Role:** Category selection tab in top nav

Pill-shaped tab with icon + label, active state shows a 2px black underline beneath the icon. Inactive text in #6a6a6a, active in #222222. 16px/500. No background fill — sits directly on white.

### Section Title with Arrow
**Role:** Row heading for horizontal scroll sections

Title in 22px/500 #222222 with tight -0.02em tracking, followed by a right-pointing arrow icon in #222222 at the same baseline. No underline, no decoration — the arrow implies navigability. Right-aligned carousel arrows in circular 40px buttons with #f7f7f7 background and #222222 chevron.

### Carousel Arrow Button
**Role:** Horizontal scroll navigation for listing rows

Circular 32px button, white #ffffff background with subtle shadow, positioned vertically centered on the row. Chevron icon stroke in #222222. Disabled state: #c1c1c1 chevron, reduced opacity.

### Ghost Outline Button
**Role:** Secondary action button

Transparent background, 1px solid #222222 border, #222222 text, border-radius: 8px, padding 0px 16px. 14px/500. No shadow. Hover: #f7f7f7 background fill.

### Filled Inverse Button
**Role:** Primary non-brand action button

Solid #222222 background, white #ffffff text, border-radius: 8px, padding 0px 16px. 14px/500. Used where Rausch would be too loud for the action hierarchy.

### Category Icon Button
**Role:** Grid icon for browse-by-category navigation

Square or rectangular button (border-radius: 8px) with icon centered above label. Icon in #222222 at 24px, label in 12px/400 #6a6a6a. Transparent background. No border.

### Footer Column Link
**Role:** Secondary site links in footer

14px/400 text in #6a6a6a, no underline, no padding. Hover: text color shifts to #222222. Arranged in multi-column grid with 12px row gap. Column headers in 14px/600 #222222.

### Social Icon Link
**Role:** Brand social links in footer

Circular icon-only button (border-radius: 9999px), 32px, transparent background, icon stroke or fill in #222222. Inline horizontal row in footer.

### Language/Currency Selector
**Role:** Locale controls in footer

Inline text + icon pair, 14px/500 #222222, globe icon to the left. No background, no border. Sits between the copyright text and social icons at the very bottom of the page.

## Do's and Don'ts

### Do
- Set body text at 14px/400 in Hof (#222222) with 1.43 line-height — this is the content backbone.
- Use Rausch (#ff385c) exclusively for the brand logo, search submit, active wishlist hearts, and one primary action per surface. No other reds.
- Give all listing card images a 12px border-radius and let them overflow into the card edge — no padding between image and text below.
- Use border-radius: 9999px for the search bar, pill buttons, wishlist hearts, and circular icon buttons. Use 12px for listing cards and 8px for ghost buttons.
- Set section headings at 22px/500 with -0.0200em letter-spacing — the tight tracking is a geometric-sans signature at that size.
- Place the page canvas at #f7f7f7 and cards at #ffffff so elevation reads through value contrast, not just shadow.
- Keep property imagery full-bleed within its card frame — no margins, no decorative borders around photographs.

### Don't
- Don't introduce additional accent colors beyond Rausch — the 0% colorfulness of the interface is deliberate; every additional hue dilutes the brand.
- Don't use shadows on listing cards. The visual system uses flat surfaces with whitespace, not elevation, to separate content.
- Don't set body text below 12px — the scale bottoms out at 11px for badges only.
- Don't round corners at inconsistent radii — the system has exactly two sizes for cards (12px and 14px) and full-pill (9999px) for interactive controls.
- Don't use borders on listing cards. Separation comes from the off-white canvas vs white card surface, not from lines.
- Don't apply Rausch to text or decorative elements — it is an action color, not a brand paint color for backgrounds or headings.
- Don't use bold (700) for body or metadata text — 700 is reserved for the 28px page titles and 21px card-titles emphasis; everything else is 400–600.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Canvas | `#f7f7f7` | Page background — soft off-white that recedes behind all content |
| 1 | Card | `#ffffff` | Property listing cards, search inputs, navigation pills — the primary interactive surface |
| 2 | Muted Surface | `#dddddd` | Skeleton/placeholder card backgrounds and disabled card states |
| 3 | Inverse | `#222222` | Dark mode surfaces, inverse buttons, high-contrast overlays |

## Elevation

- **Search bar:** `0px 0px 0px 1px rgba(0,0,0,0.02), 0px 2px 6px 0px rgba(0,0,0,0.04), 0px 4px 8px 0px rgba(0,0,0,0.10)`
- **Elevated overlay (modal, popover):** `0 8px 28px rgba(0,0,0,0.28)`
- **Dropdown / menu:** `0 6px 20px rgba(0,0,0,0.2)`
- **Tooltip:** `0 2px 4px rgba(0,0,0,0.18)`

## Imagery

Photography dominates the visual system — full-bleed property images are the primary content type. All photographs are warm, well-lit interior and exterior shots of real homes and hotels, treated with natural color grading (no heavy filters or duotones). Images are tightly cropped at 1:1 aspect ratio for listing cards, filling the card edge with no margin. Icons throughout the interface are outlined, monochrome (#222222 stroke, ~16–20px), used sparingly for navigation categories and UI controls. The logo is the only multicolor graphic element (Rausch). No illustrations, no 3D renders, no abstract graphics — the visual language is pure photography + minimal monochrome iconography on a soft white canvas.

## Layout

Full-bleed layout with no fixed max-width constraint — content stretches edge to edge within the viewport, with internal horizontal padding of approximately 40px on each side at desktop. The hero is the floating search capsule centered on a quiet white canvas with no hero image or headline — the search bar IS the hero. Below the search, the page flows into vertically stacked horizontal-scroll sections (4 rows visible: Popular homes, Great hotels, another city, Available next month), each at roughly 320px tall, separated by 48px vertical gaps. Each section uses a 7-up card grid with horizontal overflow and arrow navigation. The footer is a 3-column link grid on #f7f7f7 background, followed by a bottom bar with copyright, language/currency, and social icons. Navigation is a fixed top bar with centered tab navigation and right-aligned utility controls.

## Agent Prompt Guide

**Quick Color Reference:**
text: #222222 (Hof) · background: #ffffff (Card) / #f7f7f7 (Canvas) · border: #ebebeb (Bebe) · muted text: #6a6a6a (Foggy) · accent: #ff385c (Rausch) · primary action: no distinct CTA color

**3–5 Example Component Prompts:**

1. **Create the search bar capsule:** Full-width white capsule, border-radius: 9999px, max-width 880px, centered on #f7f7f7 canvas. Three fields side by side: 'Where' label at 16px/500 #222222 with placeholder 'Search destinations' at 14px/400 #6a6a6a, 'When' label at 16px/500 #222222 with 'Add dates' at 14px/400 #6a6a6a, 'Who' label at 16px/500 #222222 with 'Add guests' at 14px/400 #6a6a6a. Right end: circular submit button 48px diameter, #ff385c (Rausch) background, white search icon. Shadow: 0px 0px 0px 1px rgba(0,0,0,0.02), 0px 2px 6px rgba(0,0,0,0.04), 0px 4px 8px rgba(0,0,0,0.10).

2. **Create a property listing card:** Card with no border, no shadow, white background. Image at top, 1:1 aspect, 12px border-radius, filling the card width. White 'Guest favorite' pill badge in top-left (border-radius: 9999px, 12px/600 #222222, padding 6px 12px). Transparent circular wishlist button in top-right (48px, heart icon stroke white, fill #ff385c when active). Below image: property name at 14px/500 #222222 truncated to one line, then metadata at 14px/400 #6a6a6a (e.g. 'Jul 31 – Aug 5 · Business host'), then price at 14px/400 #222222 with amount in 14px/600 #222222 and a star icon + rating at 14px/400 #222222.

3. **Create the top navigation bar:** Fixed header, 80px tall, white background. Left: Airbnb logo in #ff385c (Rausch). Center: four pill tabs — All, Homes, Experiences, Services — each with a 24px outlined icon above 12px/400 label. Active tab: #222222 text with 2px #222222 underline beneath icon. Inactive: #6a6a6a text. Right: 'Become a host' text link at 14px/500 #222222, then a circular globe icon button (40px, #f7f7f7 background, #222222 icon), then a circular hamburger menu button (40px, #f7f7f7 background, #222222 icon).

4. **Create a section title with carousel arrows:** Section title at left in 22px/500 #222222 with -0.0200em tracking, followed by a right-pointing arrow icon in #222222 at the same baseline. Right side: two circular arrow buttons (32px, white #ffffff background, subtle shadow), left chevron and right chevron in #222222, vertically centered on the row height.

5. **Create a footer link column:** Three-column grid of links on #f7f7f7 background. Each column starts with a header at 14px/600 #222222, followed by 6–8 links at 14px/400 #6a6a6a with 12px row spacing. Hover state: links transition to #222222. No underlines anywhere.

## Similar Brands

- **Booking.com** — Same white-canvas approach with property-image-led cards, but Booking uses blue accents instead of coral
- **Vrbo** — Same full-bleed photography card pattern in horizontal scroll rows, similar card radii and metadata hierarchy
- **Tripadvisor** — Same image-first listing grid layout with title + metadata + price beneath, similar typographic scale
- **Linear** — Same near-monochrome UI philosophy with one saturated accent color and geometric sans typography, though Linear is darker

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-rausch: #ff385c;
  --color-rausch-600: #e00b41;
  --color-hof: #222222;
  --color-foggy: #6a6a6a;
  --color-grey-500: #c1c1c1;
  --color-bebe: #ebebeb;
  --color-deco: #dddddd;
  --color-faint: #f7f7f7;
  --color-white: #ffffff;

  /* Typography — Font Families */
  --font-airbnb-cereal-vf: 'Airbnb Cereal VF', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Layout */
  --page-max-width: 1440px;
  --section-gap: 48px;
  --card-padding: 12px;
  --element-gap: 12px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-badges: 9999px;
  --radius-inputs: 8px;
  --radius-avatars: 9999px;
  --radius-buttons: 9999px;
  --radius-search-bar: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;

  /* Surfaces */
  --surface-canvas: #f7f7f7;
  --surface-card: #ffffff;
  --surface-muted-surface: #dddddd;
  --surface-inverse: #222222;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-rausch: #ff385c;
  --color-rausch-600: #e00b41;
  --color-hof: #222222;
  --color-foggy: #6a6a6a;
  --color-grey-500: #c1c1c1;
  --color-bebe: #ebebeb;
  --color-deco: #dddddd;
  --color-faint: #f7f7f7;
  --color-white: #ffffff;

  /* Typography */
  --font-airbnb-cereal-vf: 'Airbnb Cereal VF', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;
}
```
@theme {
  /* Colors */
  --color-rausch: #ff385c;
  --color-rausch-600: #e00b41;
  --color-hof: #222222;
  --color-foggy: #6a6a6a;
  --color-grey-500: #c1c1c1;
  --color-bebe: #ebebeb;
  --color-deco: #dddddd;
  --color-faint: #f7f7f7;
  --color-white: #ffffff;

  /* Typography */
  --font-airbnb-cereal-vf: 'Airbnb Cereal VF', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;
}
:root {
  /* Colors */
  --color-rausch: #ff385c;
  --color-rausch-600: #e00b41;
  --color-hof: #222222;
  --color-foggy: #6a6a6a;
  --color-grey-500: #c1c1c1;
  --color-bebe: #ebebeb;
  --color-deco: #dddddd;
  --color-faint: #f7f7f7;
  --color-white: #ffffff;

  /* Typography — Font Families */
  --font-airbnb-cereal-vf: 'Airbnb Cereal VF', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Layout */
  --page-max-width: 1440px;
  --section-gap: 48px;
  --card-padding: 12px;
  --element-gap: 12px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-badges: 9999px;
  --radius-inputs: 8px;
  --radius-avatars: 9999px;
  --radius-buttons: 9999px;
  --radius-search-bar: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;

  /* Surfaces */
  --surface-canvas: #f7f7f7;
  --surface-card: #ffffff;
  --surface-muted-surface: #dddddd;
  --surface-inverse: #222222;
}
:root {
  /* Colors */
  --color-rausch: #ff385c;
  --color-rausch-600: #e00b41;
  --color-hof: #222222;
  --color-foggy: #6a6a6a;
  --color-grey-500: #c1c1c1;
  --color-bebe: #ebebeb;
  --color-deco: #dddddd;
  --color-faint: #f7f7f7;
  --color-white: #ffffff;

  /* Typography — Font Families */
  --font-airbnb-cereal-vf: 'Airbnb Cereal VF', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 11px;
  --leading-caption: 1.18;
  --tracking-caption: 0px;
  --text-ui: 16px;
  --leading-ui: 1.25;
  --tracking-ui: 0px;
  --text-subheading: 20px;
  --leading-subheading: 1.2;
  --tracking-subheading: -0.18px;
  --text-heading-sm: 22px;
  --leading-heading-sm: 1.18;
  --tracking-heading-sm: -0.44px;
  --text-heading: 28px;
  --leading-heading: 1.43;
  --tracking-heading: 0px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-40: 40px;
  --spacing-44: 44px;
  --spacing-48: 48px;

  /* Layout */
  --page-max-width: 1440px;
  --section-gap: 48px;
  --card-padding: 12px;
  --element-gap: 12px;

  /* Border Radius */
  --radius-sm: 1.5px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 14px;
  --radius-2xl: 20px;
  --radius-3xl: 32px;
  --radius-full: 50px;
  --radius-full-2: 100px;
  --radius-full-3: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-badges: 9999px;
  --radius-inputs: 8px;
  --radius-avatars: 9999px;
  --radius-buttons: 9999px;
  --radius-search-bar: 9999px;

  /* Shadows */
  --shadow-subtle: rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px;

  /* Surfaces */
  --surface-canvas: #f7f7f7;
  --surface-card: #ffffff;
  --surface-muted-surface: #dddddd;
  --surface-inverse: #222222;
}
{
  "color": {
    "rausch": {
      "$value": "#ff385c",
      "$type": "color",
      "$description": "Rausch — Red decorative accent for icons, marks, and small graphic details. Do not promote it to the primary CTA color"
    },
    "rausch-600": {
      "$value": "#e00b41",
      "$type": "color",
      "$description": "Rausch 600 — Pressed and dark-state variant of Rausch for hover/active surfaces of the brand accent"
    },
    "hof": {
      "$value": "#222222",
      "$type": "color",
      "$description": "Hof — Primary text, body copy, headings, icon strokes, and inverse backgrounds — a near-black neutral that anchors the entire achromatic system"
    },
    "foggy": {
      "$value": "#6a6a6a",
      "$type": "color",
      "$description": "Foggy — Secondary text, muted labels, helper copy, disabled icon fills, and subdued metadata beneath card titles"
    },
    "grey-500": {
      "$value": "#c1c1c1",
      "$type": "color",
      "$description": "Grey 500 — Disabled text, placeholder text in inputs, and muted icon strokes where state de-emphasis is required"
    },
    "bebe": {
      "$value": "#ebebeb",
      "$type": "color",
      "$description": "Bebe — Hairline borders, input underlines, dividers between list rows, and subtle separator lines"
    },
    "deco": {
      "$value": "#dddddd",
      "$type": "color",
      "$description": "Deco — Card surface backgrounds for muted containers, skeleton placeholders, and disabled card states"
    },
    "faint": {
      "$value": "#f7f7f7",
      "$type": "color",
      "$description": "Faint — Page canvas background, footer surface, and hover state for interactive surfaces — the soft off-white that sets the page apart from pure white cards"
    },
    "white": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "White — Elevated card surfaces, input fields, modals, and the primary surface against the off-white canvas"
    }
  },
  "font": {
    "airbnb-cereal-vf": {
      "$value": "Airbnb Cereal VF",
      "$type": "fontFamily",
      "$description": "Custom geometric sans designed for Airbnb. Body at 14px/400 carries most content; UI labels at 16px/500; section headings step up through 20px/600, 22px/500 with tight -0.02em tracking, and 28px/700 for page-level titles. Negative tracking tightens as size increases, a hallmark of geometric sans at display sizes. Activates the 'salt' alternate glyph feature."
    }
  },
  "typography": {
    "xs": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "11px",
        "fontWeight": 600,
        "lineHeight": 1.18,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs at 11px"
    },
    "xs-2": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "12px",
        "fontWeight": 500,
        "lineHeight": 1.33,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-2 at 12px"
    },
    "xs-3": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.33,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-3 at 12px"
    },
    "xs-4": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "12px",
        "fontWeight": 700,
        "lineHeight": 1.33,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-4 at 12px"
    },
    "sm": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "13px",
        "fontWeight": 400,
        "lineHeight": 1.23,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm at 13px"
    },
    "sm-2": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "13px",
        "fontWeight": 500,
        "lineHeight": 1.23,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-2 at 13px"
    },
    "sm-3": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "13px",
        "fontWeight": 600,
        "lineHeight": 1.23,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-3 at 13px"
    },
    "sm-4": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.43,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-4 at 14px"
    },
    "sm-5": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "14px",
        "fontWeight": 500,
        "lineHeight": 1.29,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-5 at 14px"
    },
    "sm-6": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.29,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-6 at 14px"
    },
    "sm-7": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-7 at 14px"
    },
    "sm-8": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "14px",
        "fontWeight": 600,
        "lineHeight": 1.43,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-8 at 14px"
    },
    "base": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.25,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base at 16px"
    },
    "xl": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "20px",
        "fontWeight": 600,
        "lineHeight": 1.2,
        "letterSpacing": "-0.009em"
      },
      "$type": "typography",
      "$description": "Typography step xl at 20px"
    },
    "xl-2": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "21px",
        "fontWeight": 700,
        "lineHeight": 1.43,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xl-2 at 21px"
    },
    "xl-3": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "22px",
        "fontWeight": 500,
        "lineHeight": 1.18,
        "letterSpacing": "-0.02em"
      },
      "$type": "typography",
      "$description": "Typography step xl-3 at 22px"
    },
    "2xl": {
      "$value": {
        "fontFamily": "Airbnb Cereal VF",
        "fontSize": "28px",
        "fontWeight": 700,
        "lineHeight": 1.43,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 2xl at 28px"
    }
  },
  "spacing": {
    "4": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Spacing 4px"
    },
    "8": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Spacing 8px"
    },
    "12": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Spacing 12px"
    },
    "16": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Spacing 16px"
    },
    "20": {
      "$value": "20px",
      "$type": "dimension",
      "$description": "Spacing 20px"
    },
    "24": {
      "$value": "24px",
      "$type": "dimension",
      "$description": "Spacing 24px"
    },
    "28": {
      "$value": "28px",
      "$type": "dimension",
      "$description": "Spacing 28px"
    },
    "32": {
      "$value": "32px",
      "$type": "dimension",
      "$description": "Spacing 32px"
    },
    "40": {
      "$value": "40px",
      "$type": "dimension",
      "$description": "Spacing 40px"
    },
    "44": {
      "$value": "44px",
      "$type": "dimension",
      "$description": "Spacing 44px"
    },
    "48": {
      "$value": "48px",
      "$type": "dimension",
      "$description": "Spacing 48px"
    },
    "unit": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Base spacing unit"
    }
  },
  "radius": {
    "sm": {
      "$value": "1.5px",
      "$type": "dimension",
      "$description": "Border radius sm"
    },
    "md": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Border radius md"
    },
    "lg": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Border radius lg"
    },
    "xl": {
      "$value": "14px",
      "$type": "dimension",
      "$description": "Border radius xl"
    },
    "2xl": {
      "$value": "20px",
      "$type": "dimension",
      "$description": "Border radius 2xl"
    },
    "3xl": {
      "$value": "32px",
      "$type": "dimension",
      "$description": "Border radius 3xl"
    },
    "full": {
      "$value": "50px",
      "$type": "dimension",
      "$description": "Border radius full"
    },
    "full-2": {
      "$value": "100px",
      "$type": "dimension",
      "$description": "Border radius full-2"
    },
    "full-3": {
      "$value": "9999px",
      "$type": "dimension",
      "$description": "Border radius full-3"
    }
  },
  "shadow": {
    "subtle": {
      "$value": "rgba(0, 0, 0, 0.02) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 2px 6px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px",
      "$type": "shadow",
      "$description": "Shadow elevation subtle"
    }
  },
  "surface": {
    "canvas": {
      "$value": "#f7f7f7",
      "$type": "color",
      "$description": "Surface level 0: Page background — soft off-white that recedes behind all content"
    },
    "card": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Surface level 1: Property listing cards, search inputs, navigation pills — the primary interactive surface"
    },
    "muted-surface": {
      "$value": "#dddddd",
      "$type": "color",
      "$description": "Surface level 2: Skeleton/placeholder card backgrounds and disabled card states"
    },
    "inverse": {
      "$value": "#222222",
      "$type": "color",
      "$description": "Surface level 3: Dark mode surfaces, inverse buttons, high-contrast overlays"
    }
  },
  "$extensions": {
    "com.refero.extraction": {
      "url": "https://www.airbnb.com",
      "siteName": "Airbnb",
      "extractedAt": "2026-07-03T03:15:59.260Z",
      "variant": "extended"
    }
  }
}
# Uber — Style Reference
> Black-and-white transit kiosk. Picture a monochrome wayfinding panel where the only color comes from editorial illustrations mounted beside the input form.

**Theme:** light

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Uber's interface is a disciplined black-on-white transit kiosk: every screen is a white canvas anchored by a single black navigation bar, a black footer, and solid black controls, with zero chromatic UI color. All color in the system lives inside flat editorial illustrations — a packed suitcase, two riders in a car, a bowl of food — that float beside the form rather than within it. Typography is custom and confident: UberMove at 52px for headlines with tight 1.22 line-height, UberMoveText at 14–18px for everything else, and a single weight (400) does the work that other systems spread across three. Components are flat, borders are 1px hairline grays, and radii are binary — 8px for cards, inputs, and standard buttons, or a full 999px pill for nav CTAs and toggles. The only structural rhythm break is the sticky black 'See prices' bar that follows scroll, a persistent commitment to the next conversion.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Jet Black | `#000000` | `--color-jet-black` | Headings, body text, top navigation bar, footer background, filled controls, sticky bottom bar, location pin icons — the achromatic anchor that gives the white canvas its structure |
| Paper White | `#ffffff` | `--color-paper-white` | Page background, card surfaces, text on dark bars, input fields — the dominant canvas that every other element sits on |
| Mist Gray | `#f6f6f6` | `--color-mist-gray` | Suggestion card backgrounds, subtle section washes, input field fills, nav hover states — a single step off white that creates depth without contrast |
| Charcoal | `#333333` | `--color-charcoal` | Secondary headings, footer column titles, darker body text variant — used when pure black feels too heavy on dense surfaces |
| Iron Gray | `#767676` | `--color-iron-gray` | Input field borders, divider lines, placeholder-adjacent borders — the workhorse hairline color |
| Ash Gray | `#afafaf` | `--color-ash-gray` | Muted helper text, disabled-link text, secondary metadata in body copy — disappears by design |
| Slate | `#5e5e5e` | `--color-slate` | Body text on light surfaces where full black would feel aggressive, secondary paragraph copy |
| Graphite | `#4b4b4b` | `--color-graphite` | Supporting neutral for secondary UI, dividers, and muted labels. Do not promote it to the primary CTA color |
| Faded Teal | `#9dcdd6` | `--color-faded-teal` | Blue supporting accent for decorative details and low-frequency emphasis. |

## Tokens — Typography

### sans-serif — sans-serif — detected in extracted data but not described by AI · `--font-sans-serif`
- **Weights:** 400
- **Sizes:** 16px
- **Line height:** 1.2
- **Role:** sans-serif — detected in extracted data but not described by AI

### UberMove — Headlines, hero copy, display text. At 52px with 1.22 line-height and weight 400, it is the brand's voice — geometric, calm, never bold-display-loud. Weight 700 reserved for nav brand mark and emphasized headings · `--font-ubermove`
- **Substitute:** Inter, Helvetica Neue, system-ui
- **Weights:** 400, 700
- **Sizes:** 20px, 24px, 36px, 52px
- **Line height:** 1.22, 1.23, 1.33, 1.40
- **Letter spacing:** normal
- **Role:** Headlines, hero copy, display text. At 52px with 1.22 line-height and weight 400, it is the brand's voice — geometric, calm, never bold-display-loud. Weight 700 reserved for nav brand mark and emphasized headings

### UberMoveText — Body copy, button labels, nav links, input text, helper text, footer links. The workhorse family at 14–18px / weight 400. Weight 500 is rare — used only for emphasis in nav or button labels that need to carry slightly more weight than surrounding text · `--font-ubermovetext`
- **Substitute:** Inter, system-ui, -apple-system
- **Weights:** 400, 500
- **Sizes:** 12px, 14px, 16px, 18px, 24px
- **Line height:** 1.14, 1.20, 1.25, 1.33, 1.43, 1.50, 1.67, 2.00
- **Letter spacing:** normal
- **Role:** Body copy, button labels, nav links, input text, helper text, footer links. The workhorse family at 14–18px / weight 400. Weight 500 is rare — used only for emphasis in nav or button labels that need to carry slightly more weight than surrounding text

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 12px | 1.67 | — | `--text-caption` |
| body-sm | — | — | 14px | 1.5 | — | `--text-body-sm` |
| body | — | — | 16px | 1.43 | — | `--text-body` |
| subheading | — | — | 18px | 1.33 | — | `--text-subheading` |
| heading-sm | — | — | 24px | 1.33 | — | `--text-heading-sm` |
| heading | — | — | 36px | 1.22 | — | `--text-heading` |
| display | — | — | 52px | 1.23 | — | `--text-display` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** comfortable

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 32 | 32px | `--spacing-32` |
| 36 | 36px | `--spacing-36` |
| 48 | 48px | `--spacing-48` |
| 64 | 64px | `--spacing-64` |

### Border Radius

| Element | Value |
|---------|-------|
| tabs | 8px |
| cards | 8px |
| pills | 9999px |
| inputs | 8px |
| buttons | 8px |

### Layout

- **Page max-width:** 1200px
- **Section gap:** 64px
- **Card padding:** 24px
- **Element gap:** 16px

## Components

### Black Filled Button
**Role:** Primary conversion control — 'See prices', 'Log in to your account'

Solid #000000 background, #ffffff text in UberMoveText 16px weight 400. 8px border-radius, 12px vertical padding × 16px horizontal padding. No shadow, no border, no hover state variation visible. Text is left-padded to clear the label; on mobile it stretches full-width.

### White Pill Button
**Role:** Navigation CTA — 'Sign up' in the top bar

#ffffff background, #000000 text in UberMoveText 14px weight 400. 9999px border-radius (full pill), 6px vertical × 16px horizontal padding. Inverts the black-bar context it sits inside — the white pill is the only thing that breaks the black nav.

### Location Input Field
**Role:** Pickup and dropoff entry in the hero form

#ffffff background with a 1px #767676 border, 8px radius. 16px vertical padding. Left side has a vertical timeline track with a black filled circle (pickup) and black square (dropoff) connected by a thin line. Placeholder text in UberMoveText 16px weight 400, #000000. An arrow icon sits right-aligned in the pickup row.

### Trip Type Toggle
**Role:** Switching between 'Pickup now' and 'Schedule ahead' modes

Full-pill 9999px radius container with #f6f6f6 background. Active state shows a clock icon + 'Pickup now' label in UberMoveText 16px. Inactive state is bare text. Sits directly above the input stack as a compact mode selector.

### Suggestion Card
**Role:** Service category tiles — Ride, Reserve, Food, Package

#f6f6f6 background, 8px border-radius, no border, no shadow. Two-column internal layout: left column holds an UberMoveText 16px weight 500 title and 14px weight 400 description in #5e5e5, plus a 'Details' link in weight 500 underlined. Right column holds a flat illustration (~120px wide) showing a car, calendar, or food bowl. Cards sit in a 3-column grid with 16px gaps.

### Top Navigation Bar
**Role:** Global site navigation — persistent across all pages

#000000 background, full-width, ~56px height. Left: Uber wordmark in white UberMove. Center: nav links (Ride, Earn, Business, Uber Eats, About) in UberMoveText 14px weight 400 #ffffff, with a dropdown chevron on About. Right: globe icon + 'EN', 'Help' link, 'Log in' link, then the white pill 'Sign up' button. 16px horizontal padding on the link cluster.

### Sticky Bottom Bar
**Role:** Persistent conversion anchor that follows scroll

#000000 background, full-width, ~56px height, position fixed to viewport bottom. Single centered label 'See prices' in #ffffff UberMoveText 16px weight 400. No button chrome — the entire bar IS the button. Overlays content with no shadow separator.

### Section Heading
**Role:** Page section titles — 'Suggestions', 'Log in to see your account details', 'Plan for later'

UberMove 36px weight 400 in #000000, line-height 1.22. Left-aligned, sits at the start of each section with 32–48px of top margin. No decorative elements, no accent color, no underline — the weight of the size and the cleanness of the typeface do all the work.

### Tab Strip
**Role:** Mode switching in the 'Plan for later' section

Horizontal row of tabs in UberMoveText 16px weight 400 #000000. Active tab has a #9dcdd6 background fill spanning the tab width with 8px radius; inactive tabs are bare text with 16px horizontal padding. Single chromatic UI element in the entire system.

### Footer
**Role:** Site-wide link directory, social, app downloads, legal

#000000 background spanning full width. Top region has a 'Visit Help Center' link in white. Four-column link grid (Company, Products, Global citizenship, Travel) with column titles in #ffffff weight 500 16px and links in #afafaf weight 400 14px, 12px row gap. Bottom row: social icons (LinkedIn, YouTube, Instagram, X) on the left, language/location selectors on the right, app store badges below. 64px vertical padding top and bottom.

### Illustration Panel
**Role:** Editorial visual companion to text sections

Contained rectangular panels (~480px wide) holding flat vector illustrations. The suitcase scene uses warm oranges (#c44a1 area), deep teals, and sandy tans. The rider portrait uses solid cobalt blue (#276ef1 area) and warm browns. No gradients, no 3D, no photography — all flat fills with hard edges. Illustrations carry all the color in the system; the UI around them stays strictly achromatic.

### City Picker Pill
**Role:** Location selector in the hero — 'Barcelona, ES · Change city'

Black filled circle (6px) followed by 'Barcelona, ES' in UberMoveText 18px weight 500 #000000, then a light gray pill containing 'Change city' in 14px weight 500. Sits above the hero headline as a compact location context.

## Do's and Don'ts

### Do
- Use #000000 for all filled buttons, the navigation bar, the footer, and the sticky bottom bar — these three black bands are the system's structural rhythm
- Use UberMove at 52px weight 400 for the primary headline; never bold it to 700
- Use 8px border-radius for all cards, inputs, and standard buttons; use 9999px only for nav CTAs and mode toggles
- Keep all UI elements achromatic — let illustrations carry color, not controls or text
- Use 1px #767676 hairline borders for input fields; never use box-shadows for separation
- Apply 64px section gaps and 16px element gaps as the default vertical rhythm
- Use #f6f6f6 for card backgrounds when the card sits directly on a #ffffff page surface

### Don't
- Don't introduce chromatic accent colors into buttons, links, or interactive controls — the system is intentionally monochrome in its UI layer
- Don't use box-shadows or drop shadows on cards, modals, or inputs — depth comes from surface color steps, not elevation
- Don't bold UberMove headlines above weight 400; the system speaks at normal weight, not display-bold
- Don't use 9999px radius on cards or inputs — pill radius is reserved for nav CTAs and trip-mode toggles
- Don't use centered body copy; text is always left-aligned within the 1200px max-width container
- Don't let illustrations bleed beyond their bounding panels or overlap surrounding type
- Don't use the #9dcdd6 teal outside of the tab strip — it is a single-purpose active-state signal, not a general accent

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Paper White | `#ffffff` | Page canvas — every section defaults to pure white |
| 1 | Mist Gray | `#f6f6f6` | Suggestion cards, input fills, subtle section differentiation |
| 2 | Jet Black | `#000000` | Top navigation bar, footer, sticky bottom bar — the structural black bands that frame the white content |

## Elevation

The system is deliberately flat — no component uses drop shadows or elevation stacking. Depth is created exclusively through the surface progression (#ffffff page → #f6f6f6 card → #000000 structural bar) and 1px hairline borders. This keeps the interface feeling like a printed transit poster rather than a software application.

## Imagery

All visual color lives inside flat editorial illustrations — no photography, no 3D, no gradients. Illustrations are vector-flat with hard edges and a limited palette of warm oranges, deep teals, cobalt blue, sandy tans, and warm browns. Scenes depict service scenarios: a packed suitcase for travel, two riders in a car for the account section, a food bowl for delivery, a shopping basket for packages. Illustrations are always contained in bounded panels beside text — never full-bleed, never overlapping type. They serve as emotional anchors for each service category while the surrounding UI stays strictly achromatic. Icon style is minimal: solid black glyphs for location pins, clock, arrows, and social marks, with no multicolor or outlined alternatives.

## Layout

Max-width ~1200px centered container with full-bleed black bars for nav and footer. Hero is a two-column split: left holds the headline + form stack (city picker, toggle, two inputs, CTA), right holds a square illustration panel. The 'Suggestions' section is a 3-column card grid with 16px gaps. The account section mirrors the hero split — text left, illustration right. 'Plan for later' is a full-width tabbed content area. Footer is a 4-column link grid on a black band. A sticky black 'See prices' bar persists at the viewport bottom across all scroll positions. Section gaps are ~64px, creating a calm vertical rhythm. The layout is strictly left-aligned for text — no centered body copy, no asymmetric text blocks.

## Agent Prompt Guide

Quick Color Reference:
- text: #000000
- background: #ffffff
- surface (cards, inputs): #f6f6f6
- border (hairlines): #767676
- muted text: #5e5e5e
- primary action: no distinct CTA color

Example Component Prompts:

1. Build the hero form: white #ffffff page background. City picker at top — black dot + 'City, Region' in UberMoveText 18px weight 500, followed by a #f6f6f6 pill containing 'Change city' in 14px weight 500. Headline below: 'Go anywhere with [Brand]' in UberMove 52px weight 400 #000000. Then a #f6f6f6 full-pill (9999px) toggle showing clock icon + 'Pickup now' in UberMoveText 16px. Two stacked input fields: #ffffff background, 1px #767676 border, 8px radius, 16px padding, left icon (filled circle for pickup, filled square for dropoff) connected by a vertical line, placeholder text 'Pickup location' / 'Dropoff location' in UberMoveText 16px #000000. Solid black #000000 button below: UberMoveText 16px weight 400 #ffffff, 8px radius, 12px 16px padding, label 'See prices'.

2. Build a suggestion card grid: 3-column layout on a #ffffff page, 16px gap between cards. Each card: #f6f6f6 background, 8px radius, 24px padding, no border, no shadow. Two-column internal layout — left 60% holds a title in UberMoveText 16px weight 500 #000000, a description in 14px weight 400 #5e5e5e, and a 'Details' link in 14px weight 500 #000000 underlined. Right 40% holds a flat vector illustration ~120px wide (car / calendar / food bowl / shopping basket).

3. Build the top navigation bar: full-width #000000 background, 56px height, flex row. Left: brand wordmark in #ffffff UberMove 20px weight 700. Center: nav links 'Ride', 'Earn', 'Business', 'Uber Eats', 'About' in UberMoveText 14px weight 400 #ffffff, 16px horizontal gap, with a small chevron after 'About'. Right cluster: globe icon + 'EN', then 'Help' text link, then 'Log in' text link, then a white #ffffff pill button 'Sign up' with 9999px radius, 6px 16px padding, text in UberMoveText 14px weight 400 #000000.

4. Build the sticky bottom bar: position fixed, bottom 0, full-width, 56px height, #000000 background. Center-aligned label 'See prices' in UberMoveText 16px weight 400 #ffffff. No border, no shadow, no rounded corners — the bar touches both viewport edges.

5. Build the tab strip: horizontal flex row, each tab is 16px horizontal padding, UberMoveText 16px weight 400 #000000. Active tab: full-width #9dcdd6 background fill, 8px radius. Inactive tabs: no background. 0px gap between tabs — the colored fill defines the active boundary.

## Similar Brands

- **Lyft** — Same achromatic black-and-white transit-kiosk approach with pink as a single accent; identical split-hero layout with form left and illustration right
- **Bolt** — Same monochrome mobility interface with solid black CTAs and flat editorial illustrations beside functional forms
- **Notion** — Same disciplined black-on-white system where all color is withheld from the UI and only appears in user content or illustrations
- **Airbnb** — Same custom geometric typeface (Airbnb Cereal ↔ UberMove) with editorial flat illustrations carrying all the chromatic content
- **DoorDash** — Same consumer-marketplace pattern of white canvas, black nav bar, three-column suggestion card grid with flat category illustrations

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-jet-black: #000000;
  --color-paper-white: #ffffff;
  --color-mist-gray: #f6f6f6;
  --color-charcoal: #333333;
  --color-iron-gray: #767676;
  --color-ash-gray: #afafaf;
  --color-slate: #5e5e5e;
  --color-graphite: #4b4b4b;
  --color-faded-teal: #9dcdd6;

  /* Typography — Font Families */
  --font-sans-serif: 'sans-serif', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermove: 'UberMove', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermovetext: 'UberMoveText', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.67;
  --text-body-sm: 14px;
  --leading-body-sm: 1.5;
  --text-body: 16px;
  --leading-body: 1.43;
  --text-subheading: 18px;
  --leading-subheading: 1.33;
  --text-heading-sm: 24px;
  --leading-heading-sm: 1.33;
  --text-heading: 36px;
  --leading-heading: 1.22;
  --text-display: 52px;
  --leading-display: 1.23;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-48: 48px;
  --spacing-64: 64px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 64px;
  --card-padding: 24px;
  --element-gap: 16px;

  /* Border Radius */
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 999px;

  /* Named Radii */
  --radius-tabs: 8px;
  --radius-cards: 8px;
  --radius-pills: 9999px;
  --radius-inputs: 8px;
  --radius-buttons: 8px;

  /* Surfaces */
  --surface-paper-white: #ffffff;
  --surface-mist-gray: #f6f6f6;
  --surface-jet-black: #000000;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-jet-black: #000000;
  --color-paper-white: #ffffff;
  --color-mist-gray: #f6f6f6;
  --color-charcoal: #333333;
  --color-iron-gray: #767676;
  --color-ash-gray: #afafaf;
  --color-slate: #5e5e5e;
  --color-graphite: #4b4b4b;
  --color-faded-teal: #9dcdd6;

  /* Typography */
  --font-sans-serif: 'sans-serif', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermove: 'UberMove', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermovetext: 'UberMoveText', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.67;
  --text-body-sm: 14px;
  --leading-body-sm: 1.5;
  --text-body: 16px;
  --leading-body: 1.43;
  --text-subheading: 18px;
  --leading-subheading: 1.33;
  --text-heading-sm: 24px;
  --leading-heading-sm: 1.33;
  --text-heading: 36px;
  --leading-heading: 1.22;
  --text-display: 52px;
  --leading-display: 1.23;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-48: 48px;
  --spacing-64: 64px;

  /* Border Radius */
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 999px;
}
```
@theme {
  /* Colors */
  --color-jet-black: #000000;
  --color-paper-white: #ffffff;
  --color-mist-gray: #f6f6f6;
  --color-charcoal: #333333;
  --color-iron-gray: #767676;
  --color-ash-gray: #afafaf;
  --color-slate: #5e5e5e;
  --color-graphite: #4b4b4b;
  --color-faded-teal: #9dcdd6;

  /* Typography */
  --font-sans-serif: 'sans-serif', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermove: 'UberMove', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermovetext: 'UberMoveText', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.67;
  --text-body-sm: 14px;
  --leading-body-sm: 1.5;
  --text-body: 16px;
  --leading-body: 1.43;
  --text-subheading: 18px;
  --leading-subheading: 1.33;
  --text-heading-sm: 24px;
  --leading-heading-sm: 1.33;
  --text-heading: 36px;
  --leading-heading: 1.22;
  --text-display: 52px;
  --leading-display: 1.23;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-48: 48px;
  --spacing-64: 64px;

  /* Border Radius */
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 999px;
}
:root {
  /* Colors */
  --color-jet-black: #000000;
  --color-paper-white: #ffffff;
  --color-mist-gray: #f6f6f6;
  --color-charcoal: #333333;
  --color-iron-gray: #767676;
  --color-ash-gray: #afafaf;
  --color-slate: #5e5e5e;
  --color-graphite: #4b4b4b;
  --color-faded-teal: #9dcdd6;

  /* Typography — Font Families */
  --font-sans-serif: 'sans-serif', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermove: 'UberMove', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ubermovetext: 'UberMoveText', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.67;
  --text-body-sm: 14px;
  --leading-body-sm: 1.5;
  --text-body: 16px;
  --leading-body: 1.43;
  --text-subheading: 18px;
  --leading-subheading: 1.33;
  --text-heading-sm: 24px;
  --leading-heading-sm: 1.33;
  --text-heading: 36px;
  --leading-heading: 1.22;
  --text-display: 52px;
  --leading-display: 1.23;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-48: 48px;
  --spacing-64: 64px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 64px;
  --card-padding: 24px;
  --element-gap: 16px;

  /* Border Radius */
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 999px;

  /* Named Radii */
  --radius-tabs: 8px;
  --radius-cards: 8px;
  --radius-pills: 9999px;
  --radius-inputs: 8px;
  --radius-buttons: 8px;

  /* Surfaces */
  --surface-paper-white: #ffffff;
  --surface-mist-gray: #f6f6f6;
  --surface-jet-black: #000000;
}
{
  "color": {
    "jet-black": {
      "$value": "#000000",
      "$type": "color",
      "$description": "Jet Black — Headings, body text, top navigation bar, footer background, filled controls, sticky bottom bar, location pin icons — the achromatic anchor that gives the white canvas its structure"
    },
    "paper-white": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Paper White — Page background, card surfaces, text on dark bars, input fields — the dominant canvas that every other element sits on"
    },
    "mist-gray": {
      "$value": "#f6f6f6",
      "$type": "color",
      "$description": "Mist Gray — Suggestion card backgrounds, subtle section washes, input field fills, nav hover states — a single step off white that creates depth without contrast"
    },
    "charcoal": {
      "$value": "#333333",
      "$type": "color",
      "$description": "Charcoal — Secondary headings, footer column titles, darker body text variant — used when pure black feels too heavy on dense surfaces"
    },
    "iron-gray": {
      "$value": "#767676",
      "$type": "color",
      "$description": "Iron Gray — Input field borders, divider lines, placeholder-adjacent borders — the workhorse hairline color"
    },
    "ash-gray": {
      "$value": "#afafaf",
      "$type": "color",
      "$description": "Ash Gray — Muted helper text, disabled-link text, secondary metadata in body copy — disappears by design"
    },
    "slate": {
      "$value": "#5e5e5e",
      "$type": "color",
      "$description": "Slate — Body text on light surfaces where full black would feel aggressive, secondary paragraph copy"
    },
    "graphite": {
      "$value": "#4b4b4b",
      "$type": "color",
      "$description": "Graphite — Supporting neutral for secondary UI, dividers, and muted labels. Do not promote it to the primary CTA color"
    },
    "faded-teal": {
      "$value": "#9dcdd6",
      "$type": "color",
      "$description": "Faded Teal — Blue supporting accent for decorative details and low-frequency emphasis."
    }
  },
  "font": {
    "sans-serif": {
      "$value": "sans-serif",
      "$type": "fontFamily",
      "$description": "sans-serif — detected in extracted data but not described by AI"
    },
    "ubermove": {
      "$value": "UberMove",
      "$type": "fontFamily",
      "$description": "Headlines, hero copy, display text. At 52px with 1.22 line-height and weight 400, it is the brand's voice — geometric, calm, never bold-display-loud. Weight 700 reserved for nav brand mark and emphasized headings"
    },
    "ubermovetext": {
      "$value": "UberMoveText",
      "$type": "fontFamily",
      "$description": "Body copy, button labels, nav links, input text, helper text, footer links. The workhorse family at 14–18px / weight 400. Weight 500 is rare — used only for emphasis in nav or button labels that need to carry slightly more weight than surrounding text"
    }
  },
  "typography": {
    "xs": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.67,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs at 12px"
    },
    "sm": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "14px",
        "fontWeight": 500,
        "lineHeight": 1.14,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm at 14px"
    },
    "sm-2": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.43,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-2 at 14px"
    },
    "base": {
      "$value": {
        "fontFamily": "sans-serif",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base at 16px"
    },
    "base-2": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-2 at 16px"
    },
    "base-3": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.25,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-3 at 16px"
    },
    "base-4": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-4 at 16px"
    },
    "base-5": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-5 at 16px"
    },
    "base-6": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-6 at 16px"
    },
    "lg": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "18px",
        "fontWeight": 500,
        "lineHeight": 1.33,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step lg at 18px"
    },
    "xl": {
      "$value": {
        "fontFamily": "UberMove",
        "fontSize": "20px",
        "fontWeight": 700,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xl at 20px"
    },
    "2xl": {
      "$value": {
        "fontFamily": "UberMove",
        "fontSize": "24px",
        "fontWeight": 400,
        "lineHeight": 4.67,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 2xl at 24px"
    },
    "2xl-2": {
      "$value": {
        "fontFamily": "UberMoveText",
        "fontSize": "24px",
        "fontWeight": 400,
        "lineHeight": 1,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 2xl-2 at 24px"
    },
    "2xl-3": {
      "$value": {
        "fontFamily": "UberMove",
        "fontSize": "24px",
        "fontWeight": 700,
        "lineHeight": 1.33,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 2xl-3 at 24px"
    },
    "4xl": {
      "$value": {
        "fontFamily": "UberMove",
        "fontSize": "36px",
        "fontWeight": 700,
        "lineHeight": 1.22,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 4xl at 36px"
    },
    "5xl": {
      "$value": {
        "fontFamily": "UberMove",
        "fontSize": "52px",
        "fontWeight": 700,
        "lineHeight": 1.23,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl at 52px"
    }
  },
  "spacing": {
    "4": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Spacing 4px"
    },
    "8": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Spacing 8px"
    },
    "12": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Spacing 12px"
    },
    "16": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Spacing 16px"
    },
    "20": {
      "$value": "20px",
      "$type": "dimension",
      "$description": "Spacing 20px"
    },
    "24": {
      "$value": "24px",
      "$type": "dimension",
      "$description": "Spacing 24px"
    },
    "28": {
      "$value": "28px",
      "$type": "dimension",
      "$description": "Spacing 28px"
    },
    "32": {
      "$value": "32px",
      "$type": "dimension",
      "$description": "Spacing 32px"
    },
    "36": {
      "$value": "36px",
      "$type": "dimension",
      "$description": "Spacing 36px"
    },
    "48": {
      "$value": "48px",
      "$type": "dimension",
      "$description": "Spacing 48px"
    },
    "64": {
      "$value": "64px",
      "$type": "dimension",
      "$description": "Spacing 64px"
    },
    "unit": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Base spacing unit"
    }
  },
  "radius": {
    "lg": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Border radius lg"
    },
    "xl": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Border radius xl"
    },
    "2xl": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Border radius 2xl"
    },
    "full": {
      "$value": "999px",
      "$type": "dimension",
      "$description": "Border radius full"
    }
  },
  "surface": {
    "paper-white": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Surface level 0: Page canvas — every section defaults to pure white"
    },
    "mist-gray": {
      "$value": "#f6f6f6",
      "$type": "color",
      "$description": "Surface level 1: Suggestion cards, input fills, subtle section differentiation"
    },
    "jet-black": {
      "$value": "#000000",
      "$type": "color",
      "$description": "Surface level 2: Top navigation bar, footer, sticky bottom bar — the structural black bands that frame the white content"
    }
  },
  "$extensions": {
    "com.refero.extraction": {
      "url": "https://uber.com",
      "siteName": "Uber",
      "extractedAt": "2026-06-03T16:14:29.443Z",
      "variant": "extended"
    }
  }
}
# Discord — Style Reference
> Game world behind a chat bubble — every section is a self-contained environment with its own lighting and cast of characters.

**Theme:** dark

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Deep cosmic blue fills every section like a starfield at 2am — not a background choice but a total environment. The hero plunges into a rich indigo-to-navy gradient populated with 3D characters, product screens, and floating mascots, making the UI feel like a game world rather than a marketing page. Blurple (#5865F2) — Discord's owned hue — appears only on primary CTAs, creating a controlled pop against the blue-black atmosphere. Typography does the heavy lifting: ABC Ginto Nord at weight 800 with tight -0.01em tracking slams headlines into all-caps blocks that feel like stamped metal, while body copy at 16px/1.5 stays conversational. The overall effect is a gaming-native space where every section is its own immersive stage, not a content column.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Blurple | `#5865f2` | `--color-blurple` | Primary CTA buttons, brand icon, active states — the single chromatic anchor in a near-monochrome blue-black space, creating instant recognition as the only saturated element in the layout |
| Dark Blurple | `#3442d9` | `--color-dark-blurple` | Hover state for primary buttons, pressed states |
| Hover Blurple | `#8891f2` | `--color-hover-blurple` | Button hover tint, elevated blurple interactions |
| Spring Green | `#57f287` | `--color-spring-green` | Online status indicators, success states |
| Fuchsia | `#eb459` | `--color-fuchsia` | Nitro gradient accents, special event highlights |
| Vivid Cerulean | `#00b0f4` | `--color-vivid-cerulean` | Voice/video channel indicators, info states |
| Ember Orange | `#fda220` | `--color-ember-orange` | Quest indicators, achievement highlights |
| Ekko Red | `#de2761` | `--color-ekko-red` | Destructive actions, critical alerts |
| Void | `#000000` | `--color-void` | Text on light surfaces, icon fills, overlay backgrounds |
| Snow | `#ffffff` | `--color-snow` | Primary text on dark backgrounds, button text, nav links, card backgrounds |
| Not Quite Black | `#23272a` | `--color-not-quite-black` | Secondary button text and borders, dark UI surface color |
| Dark Charcoal | `#2c2f33` | `--color-dark-charcoal` | App UI chrome surfaces, elevated dark panels |
| Graphite | `#333333` | `--color-graphite` | Tertiary text on light surfaces, image overlays |
| Fog | `#babcd9` | `--color-fog` | Subdued headings and body text on dark backgrounds — a lavender-tinted neutral that stays on-brand while reducing contrast |
| Greyple | `#99aab5` | `--color-greyple` | Disabled states, placeholder text, muted metadata |
| Dim Grey | `#50555f` | `--color-dim-grey` | Input borders, dividers, secondary icon fills |
| Off White | `#f6f6f6` | `--color-off-white` | Light section backgrounds, card surfaces in light contexts |

## Tokens — Typography

### ABC Ginto Nord Discord — All display headlines and section headings. Weight 800 is the signature move — combined with all-caps styling and -0.01em tracking, headlines compress into dense rectangular blocks. No other font or weight creates this stamped-label effect. Used at 56–61px for hero, 48px for section leads, 36px for subsections. · `--font-abc-ginto-nord-discord`
- **Substitute:** Nunito Black, Poppins 800, or Rounded Mplus 1c 800
- **Weights:** 700, 800
- **Sizes:** 36px, 48px, 56px, 61px
- **Line height:** 0.86–1.20
- **Letter spacing:** -0.01em (approx -0.56px at 56px, -0.61px at 61px)
- **Role:** All display headlines and section headings. Weight 800 is the signature move — combined with all-caps styling and -0.01em tracking, headlines compress into dense rectangular blocks. No other font or weight creates this stamped-label effect. Used at 56–61px for hero, 48px for section leads, 36px for subsections.

### ABC Ginto Discord — Navigation labels, body copy, button text, UI labels. Letter-spacing at 0.013–0.016em adds subtle openness at small sizes — compensating for the condensed feel of the Nord headline font above. Weight 500 for buttons and nav emphasis, 400 for body and metadata. · `--font-abc-ginto-discord`
- **Substitute:** Inter, DM Sans, or Nunito 400/500
- **Weights:** 400, 500
- **Sizes:** 16px, 20px
- **Line height:** 1.20–1.50
- **Letter spacing:** 0.013–0.016em
- **Role:** Navigation labels, body copy, button text, UI labels. Letter-spacing at 0.013–0.016em adds subtle openness at small sizes — compensating for the condensed feel of the Nord headline font above. Weight 500 for buttons and nav emphasis, 400 for body and metadata.

### GG Sans — Discord's proprietary UI font used inside product UI mock-ups and app interface screenshots embedded in marketing sections. Appears at 16px/1.5 exclusively — mirrors the in-product typeface to keep screenshots authentic. · `--font-gg-sans`
- **Substitute:** Inter 400
- **Weights:** 400
- **Sizes:** 16px
- **Line height:** 1.50
- **Role:** Discord's proprietary UI font used inside product UI mock-ups and app interface screenshots embedded in marketing sections. Appears at 16px/1.5 exclusively — mirrors the in-product typeface to keep screenshots authentic.

### ABC Ginto Normal — Long-form paragraph body text in feature sections, link lists in footer. Functionally identical metrics to ABC Ginto Discord but a separate optical variant for extended reading. · `--font-abc-ginto-normal`
- **Substitute:** Inter 400
- **Weights:** 400
- **Sizes:** 16px
- **Line height:** 1.50
- **Role:** Long-form paragraph body text in feature sections, link lists in footer. Functionally identical metrics to ABC Ginto Discord but a separate optical variant for extended reading.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| body | — | — | 16px | 1.5 | — | `--text-body` |
| body-lg | — | — | 20px | 1.38 | — | `--text-body-lg` |
| heading-sm | — | — | 36px | 1.2 | -0.36px | `--text-heading-sm` |
| heading | — | — | 48px | 0.93 | -0.48px | `--text-heading` |
| heading-lg | — | — | 56px | 0.86 | -0.56px | `--text-heading-lg` |
| display | — | — | 61px | 0.86 | -0.61px | `--text-display` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** comfortable

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 36 | 36px | `--spacing-36` |
| 40 | 40px | `--spacing-40` |
| 48 | 48px | `--spacing-48` |
| 52 | 52px | `--spacing-52` |
| 56 | 56px | `--spacing-56` |
| 80 | 80px | `--spacing-80` |
| 112 | 112px | `--spacing-112` |
| 136 | 136px | `--spacing-136` |
| 176 | 176px | `--spacing-176` |

### Border Radius

| Element | Value |
|---------|-------|
| cards | 16px |
| pills | 104px |
| buttons | 12px |
| buttonsLarge | 16px |
| featurePanels | 24px |

### Layout

- **Page max-width:** 1200px
- **Section gap:** 80-120px
- **Card padding:** 32-48px
- **Element gap:** 8-16px

## Components

### Primary CTA Button (Blurple Filled)
**Role:** Main call-to-action, e.g. 'Open Discord in your browser'

backgroundColor #5865F2, color #FFFFFF, borderRadius 12px, padding 19.5px 24px. No border visible — the blurple fill is self-contained. Hover shifts to #3442D9. The 19.5px vertical padding makes this the tallest button variant on the page — physically dominant in the CTA pair.

### Secondary CTA Button (White Filled)
**Role:** Download prompt, paired with primary CTA

backgroundColor #FFFFFF, color #23272A, borderRadius 12px, padding 15px 24px. A clean white pill against the dark background — high contrast without blurple. Border is #23272A at 1px. The softer padding (vs primary) visually subordinates it as the secondary choice.

### Ghost Navigation Button (Transparent Outlined)
**Role:** Nav dropdown triggers and secondary navigation actions

backgroundColor transparent, color #FFFFFF, border 1px solid #FFFFFF, borderRadius 12px, padding 10px 16px. Used for nav menu items with dropdown arrows. The all-white outline on dark keeps it visible without competing with blurple.

### Log In Button (White Outlined)
**Role:** Top-right header authentication action

backgroundColor #FFFFFF, color #000000, border 1px solid #000000, borderRadius 16px, padding 10px 16px. Uses a larger 16px radius than other buttons — matches the pill-like header style. Appears on the light/frosted header strip, making the filled white surface legible against the nav background.

### Feature Showcase Card
**Role:** Full-bleed section content containers holding product screenshots and feature copy

Large rounded containers with 24px+ radius, set against the page's deep blue background. Each card uses its own gradient or solid background (purple-to-magenta for 'Group Chats', green for 'Watch Together') — section identity is expressed through the card background color, not the page background. Content splits 50/50: product screenshot left, text right. Cards span full viewport width on mobile, max ~1100px on desktop.

### 3D Character Float
**Role:** Decorative mascot and character illustrations scattered at section edges

Not interactive UI — these are 3D-rendered PNG/WebP assets positioned absolutely at section boundaries, overlapping card edges. Sizes range from ~100px to ~300px. They exit and enter sections unpredictably, creating the 'world' atmosphere. No background, no border, no radius — raw edge compositing into the page.

### Product Screen Mock-up
**Role:** Embedded Discord UI screenshots within feature cards

Screenshots of the actual Discord app rendered inside feature cards with 12-16px radius. They float slightly off-center with a subtle drop shadow. Mobile frames shown as phone outlines. Desktop frames shown as monitor bezels. The mock-ups use the real Discord dark UI (#2C2F33 surface, #23272A sidebar), grounding marketing claims in the actual product.

### Navigation Bar
**Role:** Global top navigation

Fixed header spanning full viewport width. Background is semi-transparent over the hero image — appears near-white/frosted. Contains Discord wordmark left, text nav links center (16px ABC Ginto, #FFFFFF or #000000 depending on scroll state), and 'Log In' button far right. Dropdown triggers use the ghost outlined button variant. No visible shadow — floats as a flat strip.

### Hero Section
**Role:** Full-viewport landing block

Full-bleed dark indigo background (#0E0F2D to near-black gradient implied). Headline in ABC Ginto Nord 800 at 56-61px, color #FFFFFF, all-caps, line-height 0.86, crammed into the left 50% of the viewport. Body copy at 16px ABC Ginto 400, color #FFFFFF, max-width ~380px. CTA pair (white + blurple buttons) sits below body. Right 50% holds the product mock-up composite with 3D characters overlapping both halves.

### Footer Navigation
**Role:** Site-wide footer link groups

Dark background (#23272A or #000000). Multi-column link grid with group headings in 16px ABC Ginto 500 + positive letter-spacing. Link text at 16px/1.5 weight 400, color #BABCD9 (Fog) on dark. Discord wordmark and social icons top-left. No dividers — columns separated by gap only.

## Do's and Don'ts

### Do
- Use ABC Ginto Nord 800 in all-caps for all section headlines; letter-spacing must be -0.01em to maintain the compressed rectangular silhouette.
- Keep #5865F2 (Blurple) exclusively on primary CTA buttons and interactive focus states — it is the only saturated color with a guaranteed role on every page.
- Set feature section cards with their own gradient or solid background color (purple-magenta, green, etc.) to differentiate sections, since the global page background never changes.
- Pair the blurple CTA button with a white filled secondary button using padding 15px 24px and radius 12px — never use blurple for both primary and secondary in the same CTA cluster.
- Position 3D characters and mascot assets at card edges, overlapping between sections — the overlap is what creates the immersive environment, not isolated placement.
- Apply 12px border-radius to standard buttons and 16px to the Log In/header button to maintain the subtle size hierarchy between interaction contexts.
- Use the Fog color (#BABCD9) for body text in dark sections where full white (#FFFFFF) would overpower headlines — reserve pure white for headlines and critical UI labels.

### Don't
- Never use a white or light-gray page background — the deep blue-black environment is non-negotiable for the brand atmosphere; even light-themed sections should be contained within cards.
- Never apply ABC Ginto Nord headlines at mixed-case — the all-caps + tight tracking combination is inseparable from the visual identity.
- Never place Blurple as a background color on large areas (sections, cards) — at scale it overwhelms the controlled accent role and collapses contrast with Blurple text.
- Never use gradient text on headlines — the weight and mass of the black-filled letterforms is the visual statement; gradients would undermine the stamped-metal quality.
- Never add drop shadows to feature cards — section identity comes from contrasting card backgrounds, not elevation shadow depth.
- Never reduce button border-radius below 12px — anything sharper breaks the rounded-corner system that softens the otherwise heavy typographic tone.
- Never use Greyple (#99AAB5) or Dim Grey (#50555F) as primary text colors — they are reserved for disabled, muted, and placeholder states only.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Cosmic Page | `#0e0f2d` | Global page background — deep indigo-navy environment that all sections sit within |
| 1 | App Chrome | `#23272a` | Product UI sidebar and panel backgrounds shown in mock-ups |
| 2 | App Surface | `#2c2f33` | Main content area inside product screenshots |
| 3 | Feature Card | `#5865f2` | Feature section card backgrounds — each card uses its own themed gradient/solid (not always blurple), but this represents the brand-colored variant |

## Elevation

Discord marketing pages use no traditional box-shadow elevation. Depth is created entirely through color contrast between section backgrounds and floating card surfaces. 3D rendered characters establish z-depth through artistic perspective and overlap, not CSS shadows. The only elevation cue is scale — larger elements read as closer.

## Imagery

Entirely 3D illustration and product screenshots — no photography. Characters are rendered in a cartoon-realistic 3D style with soft subsurface lighting, purple-blue-tinted shadows, and saturated clothing colors (orange, lavender, pink hoodie). They're posed mid-gesture and placed off-axis against the page, creating dynamism without a static layout grid. Product screenshots are composited into device frames (monitor bezel, phone outline) rendered in the same 3D style, making the 'product demo' feel like part of the illustration world rather than a flat screen-grab. Feature cards use full-bleed gradient backgrounds (purple-to-magenta, deep green) as the canvas for these screenshot composites — the gradient IS the scene lighting. Floating 3D props (a peach, a crystal, a robot mascot in lime green) appear at section boundaries as scene accessories. Zero photography — the visual world is entirely constructed, reinforcing that Discord is a space you build rather than a place that exists.

## Layout

Full-bleed at the page level with no explicit max-width container visible — the deep blue background extends edge-to-edge. Hero is a split composition: text block flush-left with 3D product composite filling the right half, both contained within viewport height. Feature sections below the hero use large-radius cards (~24px) that span 80-90% of the viewport width, each card being a self-contained stage. Within cards, layout is 50/50 split — product screenshot left, headline + body right (or reversed). No alternating light/dark band rhythm — all sections share the same dark background; differentiation comes from card background colors. Navigation is a fixed-top full-width bar with centered link groups. Footer uses a 4-5 column link grid. The page is extremely long (7300px+), with generous inter-section gaps of 80-120px giving each feature room to breathe.

## Agent Prompt Guide

**Quick Color Reference**
- Page background: #0E0F2D (deep indigo)
- Primary headline text: #FFFFFF
- Body text on dark: #BABCD9 (Fog)
- Primary CTA: #5865F2 (Blurple), white text
- Secondary CTA: #FFFFFF background, #23272A text
- Nav links: #FFFFFF
- Border / UI outlines: #FFFFFF (on dark) or #23272A (on light)

**Example Component Prompts**

1. **Hero Section**: Full-bleed background #0E0F2D. Left 50%: headline 'GROUP CHAT THAT'S ALL FUN & GAMES' in ABC Ginto Nord 800, 56px, #FFFFFF, all-caps, letter-spacing -0.56px, line-height 0.86. Subtext 16px ABC Ginto 400, #FFFFFF, max-width 380px, line-height 1.5. Below: two buttons — white filled (#FFFFFF bg, #23272A text, 12px radius, 15px 24px padding) + blurple filled (#5865F2 bg, #FFFFFF text, 12px radius, 19.5px 24px padding), gap 16px. Right 50%: product screen composite with 3D character overlaps.

2. **Feature Section Card** (purple variant): Card background linear-gradient from #8B31A0 to #E040A0, border-radius 24px, width 90vw centered, padding 48px. Left: Discord app screenshot in phone/desktop frame. Right: headline 'MAKE YOUR GROUP CHATS MORE FUN' in ABC Ginto Nord 800, 48px, #FFFFFF, all-caps, letter-spacing -0.48px. Body text 16px ABC Ginto 400, #FFFFFF, line-height 1.5, max-width 360px.

3. **Navigation Bar**: Full-width fixed bar, semi-transparent background. Left: Discord logo + wordmark. Center: text links in ABC Ginto 400 16px, #FFFFFF, gap 4-8px. Dropdown triggers as ghost buttons (transparent bg, #FFFFFF border 1px, 12px radius, 10px 16px padding). Far right: 'Log In' button (#FFFFFF bg, #000000 text, 16px radius, 10px 16px padding).

4. **Primary CTA Button**: backgroundColor #5865F2, color #FFFFFF, border none, borderRadius 12px, padding 19.5px 24px, font ABC Ginto 500 16px, letter-spacing 0.016em. Hover state: backgroundColor #3442D9.

5. **Footer Link Column**: Dark background #23272A. Column heading: ABC Ginto 500, 16px, #FFFFFF, letter-spacing 0.013em. Links: ABC Ginto 400, 16px, #BABCD9, line-height 1.5, gap 8px between items. 4-5 columns in a row, gap 32px between columns.

## Brand Color System

Discord's color palette is a deliberate two-tier system: a near-monochromatic dark environment (indigo-black page, white text, charcoal UI) plus a single owned hue — Blurple (#5865F2). Every other color (Spring Green for online, Fuchsia for Nitro, Cerulean for voice) appears only in contextual UI states or seasonal campaigns. This means new page designs should default to white text on dark backgrounds with Blurple as the ONLY chromatic element in the layout chrome. The extended palette (Fuchsia, Yellow, Orange, Green) is available for in-product UI mock-ups, illustration coloring, and special campaign moments — not for general page components.

## Similar Brands

- **Roblox** — Same all-caps heavy display type + 3D character mascots as primary visual storytelling, placed loosely against colored environments
- **Twitch** — Deep purple-dominant dark theme with a single vivid brand accent color reserved for CTAs, gaming-community audience
- **Epic Games Store** — Full-bleed dark environments, product screenshot composites inside illustrated frames, large-type section headers in white on near-black
- **Spotify (gaming campaigns)** — Saturated gradient card backgrounds as section differentiators within an otherwise monochromatic dark page structure
- **Supercell** — 3D cartoon characters with subsurface-lit rendering, posed dynamically at section edges, overlapping layout containers

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-blurple: #5865f2;
  --color-dark-blurple: #3442d9;
  --color-hover-blurple: #8891f2;
  --color-spring-green: #57f287;
  --color-fuchsia: #eb459;
  --color-vivid-cerulean: #00b0f4;
  --color-ember-orange: #fda220;
  --color-ekko-red: #de2761;
  --color-void: #000000;
  --color-snow: #ffffff;
  --color-not-quite-black: #23272a;
  --color-dark-charcoal: #2c2f33;
  --color-graphite: #333333;
  --color-fog: #babcd9;
  --color-greyple: #99aab5;
  --color-dim-grey: #50555f;
  --color-off-white: #f6f6f6;

  /* Typography — Font Families */
  --font-abc-ginto-nord-discord: 'ABC Ginto Nord Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-discord: 'ABC Ginto Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-gg-sans: 'GG Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-normal: 'ABC Ginto Normal', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-body: 16px;
  --leading-body: 1.5;
  --text-body-lg: 20px;
  --leading-body-lg: 1.38;
  --text-heading-sm: 36px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -0.36px;
  --text-heading: 48px;
  --leading-heading: 0.93;
  --tracking-heading: -0.48px;
  --text-heading-lg: 56px;
  --leading-heading-lg: 0.86;
  --tracking-heading-lg: -0.56px;
  --text-display: 61px;
  --leading-display: 0.86;
  --tracking-display: -0.61px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;
  --font-weight-extrabold: 800;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-52: 52px;
  --spacing-56: 56px;
  --spacing-80: 80px;
  --spacing-112: 112px;
  --spacing-136: 136px;
  --spacing-176: 176px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 80-120px;
  --card-padding: 32-48px;
  --element-gap: 8-16px;

  /* Border Radius */
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 104px;
  --radius-full-2: 120px;

  /* Named Radii */
  --radius-cards: 16px;
  --radius-pills: 104px;
  --radius-buttons: 12px;
  --radius-buttonslarge: 16px;
  --radius-featurepanels: 24px;

  /* Surfaces */
  --surface-cosmic-page: #0e0f2d;
  --surface-app-chrome: #23272a;
  --surface-app-surface: #2c2f33;
  --surface-feature-card: #5865f2;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-blurple: #5865f2;
  --color-dark-blurple: #3442d9;
  --color-hover-blurple: #8891f2;
  --color-spring-green: #57f287;
  --color-fuchsia: #eb459;
  --color-vivid-cerulean: #00b0f4;
  --color-ember-orange: #fda220;
  --color-ekko-red: #de2761;
  --color-void: #000000;
  --color-snow: #ffffff;
  --color-not-quite-black: #23272a;
  --color-dark-charcoal: #2c2f33;
  --color-graphite: #333333;
  --color-fog: #babcd9;
  --color-greyple: #99aab5;
  --color-dim-grey: #50555f;
  --color-off-white: #f6f6f6;

  /* Typography */
  --font-abc-ginto-nord-discord: 'ABC Ginto Nord Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-discord: 'ABC Ginto Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-gg-sans: 'GG Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-normal: 'ABC Ginto Normal', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-body: 16px;
  --leading-body: 1.5;
  --text-body-lg: 20px;
  --leading-body-lg: 1.38;
  --text-heading-sm: 36px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -0.36px;
  --text-heading: 48px;
  --leading-heading: 0.93;
  --tracking-heading: -0.48px;
  --text-heading-lg: 56px;
  --leading-heading-lg: 0.86;
  --tracking-heading-lg: -0.56px;
  --text-display: 61px;
  --leading-display: 0.86;
  --tracking-display: -0.61px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-52: 52px;
  --spacing-56: 56px;
  --spacing-80: 80px;
  --spacing-112: 112px;
  --spacing-136: 136px;
  --spacing-176: 176px;

  /* Border Radius */
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 104px;
  --radius-full-2: 120px;
}
```
@theme {
  /* Colors */
  --color-blurple: #5865f2;
  --color-dark-blurple: #3442d9;
  --color-hover-blurple: #8891f2;
  --color-spring-green: #57f287;
  --color-fuchsia: #eb459;
  --color-vivid-cerulean: #00b0f4;
  --color-ember-orange: #fda220;
  --color-ekko-red: #de2761;
  --color-void: #000000;
  --color-snow: #ffffff;
  --color-not-quite-black: #23272a;
  --color-dark-charcoal: #2c2f33;
  --color-graphite: #333333;
  --color-fog: #babcd9;
  --color-greyple: #99aab5;
  --color-dim-grey: #50555f;
  --color-off-white: #f6f6f6;

  /* Typography */
  --font-abc-ginto-nord-discord: 'ABC Ginto Nord Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-discord: 'ABC Ginto Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-gg-sans: 'GG Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-normal: 'ABC Ginto Normal', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-body: 16px;
  --leading-body: 1.5;
  --text-body-lg: 20px;
  --leading-body-lg: 1.38;
  --text-heading-sm: 36px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -0.36px;
  --text-heading: 48px;
  --leading-heading: 0.93;
  --tracking-heading: -0.48px;
  --text-heading-lg: 56px;
  --leading-heading-lg: 0.86;
  --tracking-heading-lg: -0.56px;
  --text-display: 61px;
  --leading-display: 0.86;
  --tracking-display: -0.61px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-52: 52px;
  --spacing-56: 56px;
  --spacing-80: 80px;
  --spacing-112: 112px;
  --spacing-136: 136px;
  --spacing-176: 176px;

  /* Border Radius */
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 104px;
  --radius-full-2: 120px;
}
:root {
  /* Colors */
  --color-blurple: #5865f2;
  --color-dark-blurple: #3442d9;
  --color-hover-blurple: #8891f2;
  --color-spring-green: #57f287;
  --color-fuchsia: #eb459;
  --color-vivid-cerulean: #00b0f4;
  --color-ember-orange: #fda220;
  --color-ekko-red: #de2761;
  --color-void: #000000;
  --color-snow: #ffffff;
  --color-not-quite-black: #23272a;
  --color-dark-charcoal: #2c2f33;
  --color-graphite: #333333;
  --color-fog: #babcd9;
  --color-greyple: #99aab5;
  --color-dim-grey: #50555f;
  --color-off-white: #f6f6f6;

  /* Typography — Font Families */
  --font-abc-ginto-nord-discord: 'ABC Ginto Nord Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-discord: 'ABC Ginto Discord', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-gg-sans: 'GG Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-abc-ginto-normal: 'ABC Ginto Normal', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-body: 16px;
  --leading-body: 1.5;
  --text-body-lg: 20px;
  --leading-body-lg: 1.38;
  --text-heading-sm: 36px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -0.36px;
  --text-heading: 48px;
  --leading-heading: 0.93;
  --tracking-heading: -0.48px;
  --text-heading-lg: 56px;
  --leading-heading-lg: 0.86;
  --tracking-heading-lg: -0.56px;
  --text-display: 61px;
  --leading-display: 0.86;
  --tracking-display: -0.61px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;
  --font-weight-extrabold: 800;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-52: 52px;
  --spacing-56: 56px;
  --spacing-80: 80px;
  --spacing-112: 112px;
  --spacing-136: 136px;
  --spacing-176: 176px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 80-120px;
  --card-padding: 32-48px;
  --element-gap: 8-16px;

  /* Border Radius */
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 104px;
  --radius-full-2: 120px;

  /* Named Radii */
  --radius-cards: 16px;
  --radius-pills: 104px;
  --radius-buttons: 12px;
  --radius-buttonslarge: 16px;
  --radius-featurepanels: 24px;

  /* Surfaces */
  --surface-cosmic-page: #0e0f2d;
  --surface-app-chrome: #23272a;
  --surface-app-surface: #2c2f33;
  --surface-feature-card: #5865f2;
}
{
  "color": {
    "blurple": {
      "$value": "#5865f2",
      "$type": "color",
      "$description": "Blurple — Primary CTA buttons, brand icon, active states — the single chromatic anchor in a near-monochrome blue-black space, creating instant recognition as the only saturated element in the layout"
    },
    "dark-blurple": {
      "$value": "#3442d9",
      "$type": "color",
      "$description": "Dark Blurple — Hover state for primary buttons, pressed states"
    },
    "hover-blurple": {
      "$value": "#8891f2",
      "$type": "color",
      "$description": "Hover Blurple — Button hover tint, elevated blurple interactions"
    },
    "spring-green": {
      "$value": "#57f287",
      "$type": "color",
      "$description": "Spring Green — Online status indicators, success states"
    },
    "fuchsia": {
      "$value": "#eb459",
      "$type": "color",
      "$description": "Fuchsia — Nitro gradient accents, special event highlights"
    },
    "vivid-cerulean": {
      "$value": "#00b0f4",
      "$type": "color",
      "$description": "Vivid Cerulean — Voice/video channel indicators, info states"
    },
    "ember-orange": {
      "$value": "#fda220",
      "$type": "color",
      "$description": "Ember Orange — Quest indicators, achievement highlights"
    },
    "ekko-red": {
      "$value": "#de2761",
      "$type": "color",
      "$description": "Ekko Red — Destructive actions, critical alerts"
    },
    "void": {
      "$value": "#000000",
      "$type": "color",
      "$description": "Void — Text on light surfaces, icon fills, overlay backgrounds"
    },
    "snow": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Snow — Primary text on dark backgrounds, button text, nav links, card backgrounds"
    },
    "not-quite-black": {
      "$value": "#23272a",
      "$type": "color",
      "$description": "Not Quite Black — Secondary button text and borders, dark UI surface color"
    },
    "dark-charcoal": {
      "$value": "#2c2f33",
      "$type": "color",
      "$description": "Dark Charcoal — App UI chrome surfaces, elevated dark panels"
    },
    "graphite": {
      "$value": "#333333",
      "$type": "color",
      "$description": "Graphite — Tertiary text on light surfaces, image overlays"
    },
    "fog": {
      "$value": "#babcd9",
      "$type": "color",
      "$description": "Fog — Subdued headings and body text on dark backgrounds — a lavender-tinted neutral that stays on-brand while reducing contrast"
    },
    "greyple": {
      "$value": "#99aab5",
      "$type": "color",
      "$description": "Greyple — Disabled states, placeholder text, muted metadata"
    },
    "dim-grey": {
      "$value": "#50555f",
      "$type": "color",
      "$description": "Dim Grey — Input borders, dividers, secondary icon fills"
    },
    "off-white": {
      "$value": "#f6f6f6",
      "$type": "color",
      "$description": "Off White — Light section backgrounds, card surfaces in light contexts"
    }
  },
  "font": {
    "abc-ginto-nord-discord": {
      "$value": "ABC Ginto Nord Discord",
      "$type": "fontFamily",
      "$description": "All display headlines and section headings. Weight 800 is the signature move — combined with all-caps styling and -0.01em tracking, headlines compress into dense rectangular blocks. No other font or weight creates this stamped-label effect. Used at 56–61px for hero, 48px for section leads, 36px for subsections."
    },
    "abc-ginto-discord": {
      "$value": "ABC Ginto Discord",
      "$type": "fontFamily",
      "$description": "Navigation labels, body copy, button text, UI labels. Letter-spacing at 0.013–0.016em adds subtle openness at small sizes — compensating for the condensed feel of the Nord headline font above. Weight 500 for buttons and nav emphasis, 400 for body and metadata."
    },
    "gg-sans": {
      "$value": "GG Sans",
      "$type": "fontFamily",
      "$description": "Discord's proprietary UI font used inside product UI mock-ups and app interface screenshots embedded in marketing sections. Appears at 16px/1.5 exclusively — mirrors the in-product typeface to keep screenshots authentic."
    },
    "abc-ginto-normal": {
      "$value": "ABC Ginto Normal",
      "$type": "fontFamily",
      "$description": "Long-form paragraph body text in feature sections, link lists in footer. Functionally identical metrics to ABC Ginto Discord but a separate optical variant for extended reading."
    }
  },
  "typography": {
    "base": {
      "$value": {
        "fontFamily": "Ggsans",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base at 16px"
    },
    "base-2": {
      "$value": {
        "fontFamily": "ABC Ginto Normal",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-2 at 16px"
    },
    "base-3": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.38,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-3 at 16px"
    },
    "base-4": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-4 at 16px"
    },
    "base-5": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "16px",
        "fontWeight": 500,
        "lineHeight": 1.2,
        "letterSpacing": "0.016em"
      },
      "$type": "typography",
      "$description": "Typography step base-5 at 16px"
    },
    "base-6": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.25,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-6 at 16px"
    },
    "base-7": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-7 at 16px"
    },
    "xl": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "20px",
        "fontWeight": 400,
        "lineHeight": 1.3,
        "letterSpacing": "0.016em"
      },
      "$type": "typography",
      "$description": "Typography step xl at 20px"
    },
    "xl-2": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "20px",
        "fontWeight": 400,
        "lineHeight": 1.3,
        "letterSpacing": "0.013em"
      },
      "$type": "typography",
      "$description": "Typography step xl-2 at 20px"
    },
    "xl-3": {
      "$value": {
        "fontFamily": "Abcgintodiscord",
        "fontSize": "20px",
        "fontWeight": 400,
        "lineHeight": 1.3,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xl-3 at 20px"
    },
    "4xl": {
      "$value": {
        "fontFamily": "Abcgintodiscordnord",
        "fontSize": "36px",
        "fontWeight": 800,
        "lineHeight": 0.93,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step 4xl at 36px"
    },
    "5xl": {
      "$value": {
        "fontFamily": "Abcgintodiscordnord",
        "fontSize": "48px",
        "fontWeight": 700,
        "lineHeight": 1.2,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl at 48px"
    },
    "5xl-2": {
      "$value": {
        "fontFamily": "Abcgintodiscordnord",
        "fontSize": "56px",
        "fontWeight": 700,
        "lineHeight": 0.86,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl-2 at 56px"
    },
    "5xl-3": {
      "$value": {
        "fontFamily": "Abcgintodiscordnord",
        "fontSize": "61px",
        "fontWeight": 700,
        "lineHeight": 0.41,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl-3 at 61px"
    }
  },
  "spacing": {
    "4": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Spacing 4px"
    },
    "8": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Spacing 8px"
    },
    "12": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Spacing 12px"
    },
    "16": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Spacing 16px"
    },
    "20": {
      "$value": "20px",
      "$type": "dimension",
      "$description": "Spacing 20px"
    },
    "24": {
      "$value": "24px",
      "$type": "dimension",
      "$description": "Spacing 24px"
    },
    "28": {
      "$value": "28px",
      "$type": "dimension",
      "$description": "Spacing 28px"
    },
    "36": {
      "$value": "36px",
      "$type": "dimension",
      "$description": "Spacing 36px"
    },
    "40": {
      "$value": "40px",
      "$type": "dimension",
      "$description": "Spacing 40px"
    },
    "48": {
      "$value": "48px",
      "$type": "dimension",
      "$description": "Spacing 48px"
    },
    "52": {
      "$value": "52px",
      "$type": "dimension",
      "$description": "Spacing 52px"
    },
    "56": {
      "$value": "56px",
      "$type": "dimension",
      "$description": "Spacing 56px"
    },
    "80": {
      "$value": "80px",
      "$type": "dimension",
      "$description": "Spacing 80px"
    },
    "112": {
      "$value": "112px",
      "$type": "dimension",
      "$description": "Spacing 112px"
    },
    "136": {
      "$value": "136px",
      "$type": "dimension",
      "$description": "Spacing 136px"
    },
    "176": {
      "$value": "176px",
      "$type": "dimension",
      "$description": "Spacing 176px"
    },
    "unit": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Base spacing unit"
    }
  },
  "radius": {
    "xl": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Border radius xl"
    },
    "2xl": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Border radius 2xl"
    },
    "full": {
      "$value": "104px",
      "$type": "dimension",
      "$description": "Border radius full"
    },
    "full-2": {
      "$value": "120px",
      "$type": "dimension",
      "$description": "Border radius full-2"
    }
  },
  "surface": {
    "cosmic-page": {
      "$value": "#0e0f2d",
      "$type": "color",
      "$description": "Surface level 0: Global page background — deep indigo-navy environment that all sections sit within"
    },
    "app-chrome": {
      "$value": "#23272a",
      "$type": "color",
      "$description": "Surface level 1: Product UI sidebar and panel backgrounds shown in mock-ups"
    },
    "app-surface": {
      "$value": "#2c2f33",
      "$type": "color",
      "$description": "Surface level 2: Main content area inside product screenshots"
    },
    "feature-card": {
      "$value": "#5865f2",
      "$type": "color",
      "$description": "Surface level 3: Feature section card backgrounds — each card uses its own themed gradient/solid (not always blurple), but this represents the brand-colored variant"
    }
  },
  "$extensions": {
    "com.refero.extraction": {
      "url": "https://discord.com",
      "siteName": "Discord",
      "extractedAt": "2026-04-11T18:08:26.644Z",
      "variant": "extended"
    }
  }
}
# Linear — Style Reference
> midnight precision instrument

**Theme:** dark

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Linear's design system is a midnight command center built on near-black surfaces (#08090a) with paper-white type and one electric acid-lime accent (#e4f222) that functions as a functional flashlight — small, high-contrast, and used sparingly to signal action. The interface treats darkness as a substrate rather than a theme: text is crisp white at tight tracking (-0.022em), weights sit in a low 400–510 band rather than bold, and borders are hairline-thin (0.5px) to let geometry do the work that shadows usually would. Components feel precision-machined — 6px and 12px radii, compact 8–12px paddings, and almost no decorative ornament — letting the product UI (issue cards, kanban boards, AI agent panels) be the only visual texture in an otherwise quiet system.



## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Void | `#08090a` | `--color-void` | Page canvas, full-bleed backgrounds — the default everything sits on |
| Carbon | `#0f1011` | `--color-carbon` | Card surfaces, nav bars — one step above canvas for contained content |
| Obsidian | `#161718` | `--color-obsidian` | Elevated surfaces, deeper card panels |
| Graphite | `#23252a` | `--color-graphite` | Subtle borders, dividers, ghost button outlines — low-contrast structural edges |
| Smoke | `#383b3f` | `--color-smoke` | Hairline borders at higher contrast than graphite — section separators |
| Ash | `#62666d` | `--color-ash` | Muted body text, inactive icons, secondary metadata |
| Fog | `#8a8f98` | `--color-fog` | Tertiary text, placeholder copy, icon fills |
| Mist | `#d0d6e0` | `--color-mist` | Secondary headings, button text on dark surfaces |
| Bone | `#e5e5e6` | `--color-bone` | Near-white surface fills, high-contrast button text |
| Paper | `#ffffff` | `--color-paper` | Primary headings, hero type, max-contrast emphasis text |
| Acid Lime | `#e4f222` | `--color-acid-lime` | Primary action buttons, active nav indicators — electric accent that breaks the monochrome system |
| Pulse Green | `#27a644` | `--color-pulse-green` | Green outline accent for tags, dividers, and focused UI edges. Use as a supporting accent, not as a status color |
| Coral Red | `#eb5757` | `--color-coral-red` | Red wash for highlight backgrounds, decorative bands, and soft emphasis behind content. Use as a supporting accent, not as a status color |
| Signal Teal | `#02b8cc` | `--color-signal-teal` | Decorative accent, informational icon fills |
| Iris Violet | `#6366f1` | `--color-iris-violet` | Tag/badge fills — soft chromatic punctuation on tags and labels |
| Lavender | `#8b5cf6` | `--color-lavender` | Secondary tag fills, category indicators |

## Tokens — Typography

### Inter Variable — Primary UI and heading typeface — used across nav, body, headings, buttons, cards · `--font-inter-variable`
- **Substitute:** Inter (variable), or system-ui as fallback
- **Weights:** 300, 400, 510, 590
- **Sizes:** 10, 11, 12, 13, 14, 15, 16, 17, 20, 24, 32, 48, 64, 72
- **Line height:** 1.0–2.75
- **Letter spacing:** -0.022em at 48–72px, -0.012em at 20–32px, -0.011em at 15px, -0.010em at 13–16px
- **OpenType features:** `"cv01" on, "ss03" on, "zero" on`
- **Role:** Primary UI and heading typeface — used across nav, body, headings, buttons, cards

### Berkeley Mono — Code-adjacent UI text — issue IDs (ENG-2703), keyboard shortcuts, monospaced metadata · `--font-berkeley-mono`
- **Substitute:** JetBrains Mono, IBM Plex Mono, or ui-monospace
- **Weights:** 400
- **Sizes:** 12, 14
- **Line height:** 1.40–1.71
- **Letter spacing:** -0.013em
- **OpenType features:** `"cv01" on, "ss03" on`
- **Role:** Code-adjacent UI text — issue IDs (ENG-2703), keyboard shortcuts, monospaced metadata

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 13px | 1.2 | — | `--text-caption` |
| body-sm | — | — | 15px | 1.6 | -0.165px | `--text-body-sm` |
| body-lg | — | — | 20px | 1.33 | -0.24px | `--text-body-lg` |
| subheading | — | — | 24px | 1.33 | -0.288px | `--text-subheading` |
| heading-sm | — | — | 32px | 1.13 | -0.704px | `--text-heading-sm` |
| heading | — | — | 48px | 1 | -1.056px | `--text-heading` |
| heading-lg | — | — | 64px | 1 | -1.408px | `--text-heading-lg` |
| display | — | — | 72px | 1 | -1.584px | `--text-display` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** compact

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 32 | 32px | `--spacing-32` |
| 36 | 36px | `--spacing-36` |
| 40 | 40px | `--spacing-40` |
| 48 | 48px | `--spacing-48` |
| 56 | 56px | `--spacing-56` |
| 64 | 64px | `--spacing-64` |
| 80 | 80px | `--spacing-80` |
| 96 | 96px | `--spacing-96` |
| 128 | 128px | `--spacing-128` |

### Border Radius

| Element | Value |
|---------|-------|
| cards | 12px |
| pills | 9999px |
| small | 2px |
| badges | 4px |
| inputs | 6px |
| buttons | 6px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| sm | `rgba(0, 0, 0, 0.4) 0px 2px 4px 0px` | `--shadow-sm` |
| md | `rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset` | `--shadow-md` |
| subtle | `rgb(35, 37, 42) 0px 0px 0px 1px inset` | `--shadow-subtle` |
| subtle-2 | `rgba(0, 0, 0, 0.2) 0px 0px 0px 1px` | `--shadow-subtle-2` |
| subtle-3 | `rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) ...` | `--shadow-subtle-3` |
| xl | `rgba(8, 9, 10, 0.6) 0px 4px 32px 0px` | `--shadow-xl` |
| subtle-4 | `rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255...` | `--shadow-subtle-4` |
| subtle-5 | `rgba(0, 0, 0, 0.1) 0px 0px 0px 2px` | `--shadow-subtle-5` |

### Layout

- **Page max-width:** 1200px
- **Section gap:** 96px
- **Card padding:** 24px
- **Element gap:** 8px

## Components

### Primary Action Button (Acid Lime)
**Role:** High-emphasis CTA — the one chromatic button in the system

Background #e4f222, text #08090a, border-radius 6px, padding 10px 16px, Inter 14px / weight 510, letter-spacing -0.011em. Sits as the sole filled chromatic element — every other button on the site is neutral.

### Nav Text Button
**Role:** Top navigation items

Transparent background, text #d0d6e0, padding 8px 12px, Inter 13px / weight 400. No border, no fill — pure typographic nav with underline on hover.

### Pill Button
**Role:** Tag chips, status pills, compact action triggers

Background rgba(255,255,255,0.05), text #d0d6e0, border-radius 9999px, padding 4px 12px, Inter 12–13px / weight 400.

### Ghost / Outline Button
**Role:** Secondary actions, less prominent CTAs

Transparent background, border 1px #23252a, text #d0d6e0, border-radius 6px, padding 8px 12px, Inter 13px / weight 400.

### Sign-up Button (Rounded Pill, Neutral)
**Role:** High-emphasis nav CTA

Background #ffffff, text #08090a, border-radius 9999px, padding 8px 16px, Inter 13px / weight 510. White pill against the dark nav bar — the second highest-contrast element after the acid-lime CTA.

### Card (Product Screenshot Frame)
**Role:** Large showcase surface for product UI screenshots

Background #0f1011, border-radius 12px, inset shadow rgb(35,37,42) 0 0 0 1px, padding 24px. Hairline inner border defines the card edge — no outer shadow, no glow.

### Card (Subtle)
**Role:** Small content cards, nested panels

Background rgba(255,255,255,0.02), border-radius 6px, shadow rgba(0,0,0,0.4) 0 2px 4px, padding 8px. Almost invisible — the card barely separates from the canvas.

### Text Input
**Role:** Form fields, search inputs

Background rgba(255,255,255,0.02), border 1px rgba(255,255,255,0.08), text #d0d6e0, border-radius 6px, padding 12px 14px, Inter 14px / weight 400. Focus ring: border brightens to #d0d6e0.

### Badge / Status Tag
**Role:** Issue status, category labels, inline metadata

Background rgba(255,255,255,0.05), text #8a8f98, border-radius 4px, padding 0px 6px, Inter 12px / weight 400. Color-coded variants use Pulse Green, Coral Red, Iris Violet, or Lavender fills.

### Logo Mark
**Role:** Brand identification in nav

Linear wordmark + geometric glyph, Inter 16px / weight 510, color #ffffff. Glyph rendered as inline SVG in white.

### Logo Bar (Customer Strip)
**Role:** Social proof — customer logos in a horizontal row

Neutral grey logos (Vercel, Cursor, Oscar, OpenAI, Coinbase, Cash App, Boom, Ramp) at #8a8f98–#d0d6e0, evenly spaced with 48–64px gaps, no card backgrounds.

### Hero Gradient Floor
**Role:** Atmospheric base under the product screenshot

Linear gradient from rgb(8,9,10) at 10% to rgb(208,214,224) at 100% — a subtle light wash that grounds the floating product UI against the void.

## Do's and Don'ts

### Do
- Use Inter Variable with font-feature-settings 'cv01' on, 'ss03' on, 'zero' on — these alternate glyphs define Linear's typographic identity
- Use #e4f222 exclusively for the single primary action per view — never for decoration, never for secondary buttons
- Set body text at 16px Inter weight 400 with line-height 1.5 — larger reading sizes (17px+ at weight 590) are reserved for body emphasis blocks
- Use letter-spacing -0.022em at 48px and above — tight tracking is non-negotiable for display type
- Set card radius to 12px, button radius to 6px, pill radius to 9999px — three radii is the entire radius vocabulary
- Use 0.5px hairline borders (#23252a or #383b3f) instead of shadows for surface separation — Linear's elevation comes from borders and subtle inner shadows
- Keep section gaps at 96px and element gaps at 8px — the 8/12/24/96 spacing ladder is the rhythm

### Don't
- Do not use bold weights (700+) — Linear's type scale caps at weight 590, the system deliberately avoids heavy display weights
- Do not use decorative gradients on buttons, cards, or text — gradients are reserved for the hero atmospheric floor only
- Do not introduce additional chromatic accent colors as actions — the acid-lime button is the only chromatic UI element
- Do not use large radii (16px+) on cards or panels — 12px is the max card radius in this system
- Do not use shadows to separate cards from the canvas — use hairline borders (#23252a) and inner inset shadows instead
- Do not use chromatic text colors for body copy — all body text sits in the #d0d6e0 / #8a8f98 / #62666d grey scale
- Do not use Berkeley Mono for headings or marketing copy — it is reserved for issue IDs, keyboard shortcuts, and technical metadata

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Void | `#08090a` | Page canvas — the default full-bleed background |
| 1 | Carbon | `#0f1011` | Card surfaces, product screenshot frames, nav containers |
| 2 | Obsidian | `#161718` | Elevated panels, deeper nested surfaces |
| 3 | Slate | `#23252a` | Interactive surface tint, ghost button fills, border-adjacent backgrounds |

## Elevation

Elevation in Linear's system is achieved almost entirely through hairline borders (0.5px #23252a or 1px inset #23252a) and subtle dark drop shadows (rgba(0,0,0,0.4) 0 2px 4px) rather than layered shadow stacks. The visual hierarchy comes from the surface-level progression (#08090a → #0f1011 → #161718 → #23252a) and border definition, not from ambient shadow. The acid-lime CTA button uses an inset shadow stack (0px 5px 2px / 0px 3px 2px / 0px 1px 1px) — the only place in the system where a real shadow is applied to a chrome element.

## Imagery

Linear's visual language is product-screenshot-first: the hero and section illustrations are real Linear app UI captured at full fidelity — issue cards, kanban boards, AI agent panels, command palettes — placed inside framed card containers with hairline borders. No stock photography, no lifestyle imagery, no abstract illustration. Logos appear as a customer strip in neutral grey (#8a8f98) at uniform size. Icons are minimal line-art SVGs in single-color grey scale. The hero screenshot floats on a subtle linear gradient (dark-to-light) that creates atmospheric depth without literal scenery. Every visual element is a functional artifact of the product itself.

## Layout

Layout is max-width contained at ~1200px, centered, with full-bleed dark backgrounds extending to viewport edges. The hero is a left-aligned oversized headline (64–72px) paired with a right-aligned link CTA, followed by a large product screenshot that bleeds beyond the max-width slightly. Section rhythm alternates between text-left/image-right 2-column compositions and full-width product showcase bands, separated by 96px vertical gaps. The customer logo strip is a single horizontal row. The page never uses 3-column card grids or masonry — information density stays low, with most sections using generous whitespace and a single focal point per screen. Navigation is a fixed top bar with left-aligned logo and right-aligned links, no sidebar, no mega-menu.

## Agent Prompt Guide

**Quick Color Reference:**
- text (primary heading): #ffffff
- text (body): #d0d6e0
- text (muted): #8a8f98
- background (canvas): #08090a
- background (card): #0f1011
- border (hairline): #23252a
- accent (CTA): #e4f222
- primary action: #e4f222 (filled action)

**3-5 Example Component Prompts:**

1. **Hero headline block:** Full-bleed #08090a canvas. Headline at 64px Inter Variable weight 510, color #ffffff, letter-spacing -0.022em, line-height 1.0. Subtext at 16px Inter weight 400, color #8a8f98. No button — secondary link text in #d0d6e0 with arrow glyph.

2. **Product screenshot card:** Background #0f1011, border-radius 12px, inset border 1px #23252a via box-shadow, padding 24px. Contains a simulated app UI at full opacity over the card surface. No outer drop shadow.

3. **Acid-lime primary action button:** Background #e4f222, text #08090a, border-radius 6px, padding 10px 16px, Inter 14px weight 510, letter-spacing -0.011em. Only one per view.

4. **Nav top bar:** Background #08090a (transparent over canvas), padding 16px horizontal, max-width 1200px centered. Logo wordmark #ffffff at 16px weight 510 left-aligned. Nav links #d0d6e0 at 13px weight 400, 8px gaps. Right-aligned white pill sign-up button: bg #ffffff, text #08090a, border-radius 9999px, padding 8px 16px.

5. **Status badge row:** Horizontal flex, 8px gap. Each badge: background rgba(255,255,255,0.05), text #8a8f98, border-radius 4px, padding 0px 6px, Inter 12px weight 400. Color-coded variants: #27a644 for success, #eb5757 for error, #6366f1 for tags.

## Type Scale Detail

Display: 72px / 510 / lh 1.0 / ls -0.022em
Hero: 64px / 510 / lh 1.0 / ls -0.022em
Section heading: 48px / 510 / lh 1.0 / ls -0.022em
Subheading: 32px / 400 / lh 1.13 / ls -0.022em
Heading: 24px / 400 / lh 1.33 / ls -0.012em
Body emphasis: 20px / 590 / lh 1.33 / ls -0.012em
Body large: 17px / 590 / lh 1.6 / ls default
Body: 16px / 400 / lh 1.5 / ls default
Body small: 15px / 400 / lh 1.6 / ls -0.011em
Caption: 13px / 400 / lh 1.2 / ls default
Label: 12px / 400 / lh 1.4 / ls default
Micro: 10px / 510 / lh 1.5 / ls default

## Similar Brands

- **Vercel** — Same dark-canvas-first approach with hairline borders, tight Inter typography, and product-screenshot-as-hero layout — both treat the product UI as the visual content rather than illustration
- **Cursor** — Identical midnight dark mode with acid-lime accent CTA, compact Inter type at 400–510 weights, and product-screenshot showcase cards at 12px radius
- **Raycast** — Shared dark precision-instrument aesthetic — compact spacing, 6px button radius, monochromatic chrome with a single functional accent color for active states
- **Framer** — Same dark-canvas layout language with large 48–64px Inter headings at tight tracking, product-screenshot hero cards, and minimal ornament between sections

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-void: #08090a;
  --color-carbon: #0f1011;
  --color-obsidian: #161718;
  --color-graphite: #23252a;
  --color-smoke: #383b3f;
  --color-ash: #62666d;
  --color-fog: #8a8f98;
  --color-mist: #d0d6e0;
  --color-bone: #e5e5e6;
  --color-paper: #ffffff;
  --color-acid-lime: #e4f222;
  --color-pulse-green: #27a644;
  --color-coral-red: #eb5757;
  --color-signal-teal: #02b8cc;
  --color-iris-violet: #6366f1;
  --color-lavender: #8b5cf6;

  /* Typography — Font Families */
  --font-inter-variable: 'Inter Variable', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-berkeley-mono: 'Berkeley Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Typography — Scale */
  --text-caption: 13px;
  --leading-caption: 1.2;
  --text-body-sm: 15px;
  --leading-body-sm: 1.6;
  --tracking-body-sm: -0.165px;
  --text-body-lg: 20px;
  --leading-body-lg: 1.33;
  --tracking-body-lg: -0.24px;
  --text-subheading: 24px;
  --leading-subheading: 1.33;
  --tracking-subheading: -0.288px;
  --text-heading-sm: 32px;
  --leading-heading-sm: 1.13;
  --tracking-heading-sm: -0.704px;
  --text-heading: 48px;
  --leading-heading: 1;
  --tracking-heading: -1.056px;
  --text-heading-lg: 64px;
  --leading-heading-lg: 1;
  --tracking-heading-lg: -1.408px;
  --text-display: 72px;
  --leading-display: 1;
  --tracking-display: -1.584px;

  /* Typography — Weights */
  --font-weight-light: 300;
  --font-weight-regular: 400;
  --font-weight-w510: 510;
  --font-weight-w590: 590;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-56: 56px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;
  --spacing-128: 128px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 96px;
  --card-padding: 24px;
  --element-gap: 8px;

  /* Border Radius */
  --radius-sm: 2px;
  --radius-md: 6px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-2xl-2: 22px;
  --radius-full: 400px;
  --radius-full-2: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-pills: 9999px;
  --radius-small: 2px;
  --radius-badges: 4px;
  --radius-inputs: 6px;
  --radius-buttons: 6px;

  /* Shadows */
  --shadow-sm: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px;
  --shadow-md: rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset;
  --shadow-subtle: rgb(35, 37, 42) 0px 0px 0px 1px inset;
  --shadow-subtle-2: rgba(0, 0, 0, 0.2) 0px 0px 0px 1px;
  --shadow-subtle-3: rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) 0px 3px 2px 0px, rgba(0, 0, 0, 0.07) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 0px 1px 0px;
  --shadow-xl: rgba(8, 9, 10, 0.6) 0px 4px 32px 0px;
  --shadow-subtle-4: rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.04) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.6) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 4px 4px 0px;
  --shadow-subtle-5: rgba(0, 0, 0, 0.1) 0px 0px 0px 2px;

  /* Surfaces */
  --surface-void: #08090a;
  --surface-carbon: #0f1011;
  --surface-obsidian: #161718;
  --surface-slate: #23252a;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-void: #08090a;
  --color-carbon: #0f1011;
  --color-obsidian: #161718;
  --color-graphite: #23252a;
  --color-smoke: #383b3f;
  --color-ash: #62666d;
  --color-fog: #8a8f98;
  --color-mist: #d0d6e0;
  --color-bone: #e5e5e6;
  --color-paper: #ffffff;
  --color-acid-lime: #e4f222;
  --color-pulse-green: #27a644;
  --color-coral-red: #eb5757;
  --color-signal-teal: #02b8cc;
  --color-iris-violet: #6366f1;
  --color-lavender: #8b5cf6;

  /* Typography */
  --font-inter-variable: 'Inter Variable', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-berkeley-mono: 'Berkeley Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Typography — Scale */
  --text-caption: 13px;
  --leading-caption: 1.2;
  --text-body-sm: 15px;
  --leading-body-sm: 1.6;
  --tracking-body-sm: -0.165px;
  --text-body-lg: 20px;
  --leading-body-lg: 1.33;
  --tracking-body-lg: -0.24px;
  --text-subheading: 24px;
  --leading-subheading: 1.33;
  --tracking-subheading: -0.288px;
  --text-heading-sm: 32px;
  --leading-heading-sm: 1.13;
  --tracking-heading-sm: -0.704px;
  --text-heading: 48px;
  --leading-heading: 1;
  --tracking-heading: -1.056px;
  --text-heading-lg: 64px;
  --leading-heading-lg: 1;
  --tracking-heading-lg: -1.408px;
  --text-display: 72px;
  --leading-display: 1;
  --tracking-display: -1.584px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-56: 56px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;
  --spacing-128: 128px;

  /* Border Radius */
  --radius-sm: 2px;
  --radius-md: 6px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-2xl-2: 22px;
  --radius-full: 400px;
  --radius-full-2: 9999px;

  /* Shadows */
  --shadow-sm: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px;
  --shadow-md: rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset;
  --shadow-subtle: rgb(35, 37, 42) 0px 0px 0px 1px inset;
  --shadow-subtle-2: rgba(0, 0, 0, 0.2) 0px 0px 0px 1px;
  --shadow-subtle-3: rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) 0px 3px 2px 0px, rgba(0, 0, 0, 0.07) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 0px 1px 0px;
  --shadow-xl: rgba(8, 9, 10, 0.6) 0px 4px 32px 0px;
  --shadow-subtle-4: rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.04) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.6) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 4px 4px 0px;
  --shadow-subtle-5: rgba(0, 0, 0, 0.1) 0px 0px 0px 2px;
}
```
@theme {
  /* Colors */
  --color-void: #08090a;
  --color-carbon: #0f1011;
  --color-obsidian: #161718;
  --color-graphite: #23252a;
  --color-smoke: #383b3f;
  --color-ash: #62666d;
  --color-fog: #8a8f98;
  --color-mist: #d0d6e0;
  --color-bone: #e5e5e6;
  --color-paper: #ffffff;
  --color-acid-lime: #e4f222;
  --color-pulse-green: #27a644;
  --color-coral-red: #eb5757;
  --color-signal-teal: #02b8cc;
  --color-iris-violet: #6366f1;
  --color-lavender: #8b5cf6;

  /* Typography */
  --font-inter-variable: 'Inter Variable', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-berkeley-mono: 'Berkeley Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Typography — Scale */
  --text-caption: 13px;
  --leading-caption: 1.2;
  --text-body-sm: 15px;
  --leading-body-sm: 1.6;
  --tracking-body-sm: -0.165px;
  --text-body-lg: 20px;
  --leading-body-lg: 1.33;
  --tracking-body-lg: -0.24px;
  --text-subheading: 24px;
  --leading-subheading: 1.33;
  --tracking-subheading: -0.288px;
  --text-heading-sm: 32px;
  --leading-heading-sm: 1.13;
  --tracking-heading-sm: -0.704px;
  --text-heading: 48px;
  --leading-heading: 1;
  --tracking-heading: -1.056px;
  --text-heading-lg: 64px;
  --leading-heading-lg: 1;
  --tracking-heading-lg: -1.408px;
  --text-display: 72px;
  --leading-display: 1;
  --tracking-display: -1.584px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-56: 56px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;
  --spacing-128: 128px;

  /* Border Radius */
  --radius-sm: 2px;
  --radius-md: 6px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-2xl-2: 22px;
  --radius-full: 400px;
  --radius-full-2: 9999px;

  /* Shadows */
  --shadow-sm: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px;
  --shadow-md: rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset;
  --shadow-subtle: rgb(35, 37, 42) 0px 0px 0px 1px inset;
  --shadow-subtle-2: rgba(0, 0, 0, 0.2) 0px 0px 0px 1px;
  --shadow-subtle-3: rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) 0px 3px 2px 0px, rgba(0, 0, 0, 0.07) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 0px 1px 0px;
  --shadow-xl: rgba(8, 9, 10, 0.6) 0px 4px 32px 0px;
  --shadow-subtle-4: rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.04) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.6) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 4px 4px 0px;
  --shadow-subtle-5: rgba(0, 0, 0, 0.1) 0px 0px 0px 2px;
}
:root {
  /* Colors */
  --color-void: #08090a;
  --color-carbon: #0f1011;
  --color-obsidian: #161718;
  --color-graphite: #23252a;
  --color-smoke: #383b3f;
  --color-ash: #62666d;
  --color-fog: #8a8f98;
  --color-mist: #d0d6e0;
  --color-bone: #e5e5e6;
  --color-paper: #ffffff;
  --color-acid-lime: #e4f222;
  --color-pulse-green: #27a644;
  --color-coral-red: #eb5757;
  --color-signal-teal: #02b8cc;
  --color-iris-violet: #6366f1;
  --color-lavender: #8b5cf6;

  /* Typography — Font Families */
  --font-inter-variable: 'Inter Variable', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-berkeley-mono: 'Berkeley Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Typography — Scale */
  --text-caption: 13px;
  --leading-caption: 1.2;
  --text-body-sm: 15px;
  --leading-body-sm: 1.6;
  --tracking-body-sm: -0.165px;
  --text-body-lg: 20px;
  --leading-body-lg: 1.33;
  --tracking-body-lg: -0.24px;
  --text-subheading: 24px;
  --leading-subheading: 1.33;
  --tracking-subheading: -0.288px;
  --text-heading-sm: 32px;
  --leading-heading-sm: 1.13;
  --tracking-heading-sm: -0.704px;
  --text-heading: 48px;
  --leading-heading: 1;
  --tracking-heading: -1.056px;
  --text-heading-lg: 64px;
  --leading-heading-lg: 1;
  --tracking-heading-lg: -1.408px;
  --text-display: 72px;
  --leading-display: 1;
  --tracking-display: -1.584px;

  /* Typography — Weights */
  --font-weight-light: 300;
  --font-weight-regular: 400;
  --font-weight-w510: 510;
  --font-weight-w590: 590;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-36: 36px;
  --spacing-40: 40px;
  --spacing-48: 48px;
  --spacing-56: 56px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;
  --spacing-128: 128px;

  /* Layout */
  --page-max-width: 1200px;
  --section-gap: 96px;
  --card-padding: 24px;
  --element-gap: 8px;

  /* Border Radius */
  --radius-sm: 2px;
  --radius-md: 6px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-2xl-2: 22px;
  --radius-full: 400px;
  --radius-full-2: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-pills: 9999px;
  --radius-small: 2px;
  --radius-badges: 4px;
  --radius-inputs: 6px;
  --radius-buttons: 6px;

  /* Shadows */
  --shadow-sm: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px;
  --shadow-md: rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset;
  --shadow-subtle: rgb(35, 37, 42) 0px 0px 0px 1px inset;
  --shadow-subtle-2: rgba(0, 0, 0, 0.2) 0px 0px 0px 1px;
  --shadow-subtle-3: rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) 0px 3px 2px 0px, rgba(0, 0, 0, 0.07) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 0px 1px 0px;
  --shadow-xl: rgba(8, 9, 10, 0.6) 0px 4px 32px 0px;
  --shadow-subtle-4: rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.04) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.6) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 4px 4px 0px;
  --shadow-subtle-5: rgba(0, 0, 0, 0.1) 0px 0px 0px 2px;

  /* Surfaces */
  --surface-void: #08090a;
  --surface-carbon: #0f1011;
  --surface-obsidian: #161718;
  --surface-slate: #23252a;
}
{
  "color": {
    "void": {
      "$value": "#08090a",
      "$type": "color",
      "$description": "Void — Page canvas, full-bleed backgrounds — the default everything sits on"
    },
    "carbon": {
      "$value": "#0f1011",
      "$type": "color",
      "$description": "Carbon — Card surfaces, nav bars — one step above canvas for contained content"
    },
    "obsidian": {
      "$value": "#161718",
      "$type": "color",
      "$description": "Obsidian — Elevated surfaces, deeper card panels"
    },
    "graphite": {
      "$value": "#23252a",
      "$type": "color",
      "$description": "Graphite — Subtle borders, dividers, ghost button outlines — low-contrast structural edges"
    },
    "smoke": {
      "$value": "#383b3f",
      "$type": "color",
      "$description": "Smoke — Hairline borders at higher contrast than graphite — section separators"
    },
    "ash": {
      "$value": "#62666d",
      "$type": "color",
      "$description": "Ash — Muted body text, inactive icons, secondary metadata"
    },
    "fog": {
      "$value": "#8a8f98",
      "$type": "color",
      "$description": "Fog — Tertiary text, placeholder copy, icon fills"
    },
    "mist": {
      "$value": "#d0d6e0",
      "$type": "color",
      "$description": "Mist — Secondary headings, button text on dark surfaces"
    },
    "bone": {
      "$value": "#e5e5e6",
      "$type": "color",
      "$description": "Bone — Near-white surface fills, high-contrast button text"
    },
    "paper": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Paper — Primary headings, hero type, max-contrast emphasis text"
    },
    "acid-lime": {
      "$value": "#e4f222",
      "$type": "color",
      "$description": "Acid Lime — Primary action buttons, active nav indicators — electric accent that breaks the monochrome system"
    },
    "pulse-green": {
      "$value": "#27a644",
      "$type": "color",
      "$description": "Pulse Green — Green outline accent for tags, dividers, and focused UI edges. Use as a supporting accent, not as a status color"
    },
    "coral-red": {
      "$value": "#eb5757",
      "$type": "color",
      "$description": "Coral Red — Red wash for highlight backgrounds, decorative bands, and soft emphasis behind content. Use as a supporting accent, not as a status color"
    },
    "signal-teal": {
      "$value": "#02b8cc",
      "$type": "color",
      "$description": "Signal Teal — Decorative accent, informational icon fills"
    },
    "iris-violet": {
      "$value": "#6366f1",
      "$type": "color",
      "$description": "Iris Violet — Tag/badge fills — soft chromatic punctuation on tags and labels"
    },
    "lavender": {
      "$value": "#8b5cf6",
      "$type": "color",
      "$description": "Lavender — Secondary tag fills, category indicators"
    }
  },
  "font": {
    "inter-variable": {
      "$value": "Inter Variable",
      "$type": "fontFamily",
      "$description": "Primary UI and heading typeface — used across nav, body, headings, buttons, cards"
    },
    "berkeley-mono": {
      "$value": "Berkeley Mono",
      "$type": "fontFamily",
      "$description": "Code-adjacent UI text — issue IDs (ENG-2703), keyboard shortcuts, monospaced metadata"
    }
  },
  "typography": {
    "xs": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "10px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "-0.015em"
      },
      "$type": "typography",
      "$description": "Typography step xs at 10px"
    },
    "xs-2": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "10px",
        "fontWeight": 510,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-2 at 10px"
    },
    "xs-3": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "10px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-3 at 10px"
    },
    "xs-4": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "11px",
        "fontWeight": 400,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-4 at 11px"
    },
    "xs-5": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "11px",
        "fontWeight": 510,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-5 at 11px"
    },
    "xs-6": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 510,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-6 at 12px"
    },
    "xs-7": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-7 at 12px"
    },
    "xs-8": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 590,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-8 at 12px"
    },
    "xs-9": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 510,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-9 at 12px"
    },
    "xs-10": {
      "$value": {
        "fontFamily": "Berkeley Mono",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.4,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-10 at 12px"
    },
    "xs-11": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 510,
        "lineHeight": 2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-11 at 12px"
    },
    "xs-12": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step xs-12 at 12px"
    },
    "xs-13": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-13 at 12px"
    },
    "xs-14": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "12px",
        "fontWeight": 510,
        "lineHeight": 2.67,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs-14 at 12px"
    },
    "sm": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm at 13px"
    },
    "sm-2": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 510,
        "lineHeight": 2.46,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-2 at 13px"
    },
    "sm-3": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-3 at 13px"
    },
    "sm-4": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 510,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-4 at 13px"
    },
    "sm-5": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step sm-5 at 13px"
    },
    "sm-6": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "13px",
        "fontWeight": 510,
        "lineHeight": 1.5,
        "letterSpacing": "-0.01em"
      },
      "$type": "typography",
      "$description": "Typography step sm-6 at 13px"
    },
    "sm-7": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "14px",
        "fontWeight": 590,
        "lineHeight": 1.5,
        "letterSpacing": "-0.013em"
      },
      "$type": "typography",
      "$description": "Typography step sm-7 at 14px"
    },
    "sm-8": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "-0.013em"
      },
      "$type": "typography",
      "$description": "Typography step sm-8 at 14px"
    },
    "sm-9": {
      "$value": {
        "fontFamily": "Berkeley Mono",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "-0.013em"
      },
      "$type": "typography",
      "$description": "Typography step sm-9 at 14px"
    },
    "sm-10": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "14px",
        "fontWeight": 510,
        "lineHeight": 1.5,
        "letterSpacing": "-0.013em"
      },
      "$type": "typography",
      "$description": "Typography step sm-10 at 14px"
    },
    "sm-11": {
      "$value": {
        "fontFamily": "Berkeley Mono",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-11 at 14px"
    },
    "sm-12": {
      "$value": {
        "fontFamily": "Berkeley Mono",
        "fontSize": "14px",
        "fontWeight": 400,
        "lineHeight": 1.71,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm-12 at 14px"
    },
    "base": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "15px",
        "fontWeight": 400,
        "lineHeight": 1.6,
        "letterSpacing": "-0.011em"
      },
      "$type": "typography",
      "$description": "Typography step base at 15px"
    },
    "base-2": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "15px",
        "fontWeight": 510,
        "lineHeight": 1.6,
        "letterSpacing": "-0.011em"
      },
      "$type": "typography",
      "$description": "Typography step base-2 at 15px"
    },
    "base-3": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "15px",
        "fontWeight": 590,
        "lineHeight": 1.6,
        "letterSpacing": "-0.011em"
      },
      "$type": "typography",
      "$description": "Typography step base-3 at 15px"
    },
    "base-4": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "15px",
        "fontWeight": 300,
        "lineHeight": 1.47,
        "letterSpacing": "-0.011em"
      },
      "$type": "typography",
      "$description": "Typography step base-4 at 15px"
    },
    "base-5": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "15px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-5 at 15px"
    },
    "base-6": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-6 at 16px"
    },
    "base-7": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "16px",
        "fontWeight": 590,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-7 at 16px"
    },
    "base-8": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-8 at 16px"
    },
    "base-9": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "16px",
        "fontWeight": 510,
        "lineHeight": 1.5,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-9 at 16px"
    },
    "base-10": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "16px",
        "fontWeight": 510,
        "lineHeight": 2.75,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-10 at 16px"
    },
    "lg": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "17px",
        "fontWeight": 590,
        "lineHeight": 1.6,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step lg at 17px"
    },
    "xl": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "20px",
        "fontWeight": 590,
        "lineHeight": 1.33,
        "letterSpacing": "-0.012em"
      },
      "$type": "typography",
      "$description": "Typography step xl at 20px"
    },
    "2xl": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "24px",
        "fontWeight": 400,
        "lineHeight": 1.33,
        "letterSpacing": "-0.012em"
      },
      "$type": "typography",
      "$description": "Typography step 2xl at 24px"
    },
    "3xl": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "32px",
        "fontWeight": 400,
        "lineHeight": 1.13,
        "letterSpacing": "-0.022em"
      },
      "$type": "typography",
      "$description": "Typography step 3xl at 32px"
    },
    "5xl": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "48px",
        "fontWeight": 510,
        "lineHeight": 1,
        "letterSpacing": "-0.022em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl at 48px"
    },
    "5xl-2": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "64px",
        "fontWeight": 510,
        "lineHeight": 1,
        "letterSpacing": "-0.022em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl-2 at 64px"
    },
    "5xl-3": {
      "$value": {
        "fontFamily": "Inter Variable",
        "fontSize": "72px",
        "fontWeight": 510,
        "lineHeight": 1,
        "letterSpacing": "-0.022em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl-3 at 72px"
    }
  },
  "spacing": {
    "4": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Spacing 4px"
    },
    "8": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Spacing 8px"
    },
    "12": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Spacing 12px"
    },
    "16": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Spacing 16px"
    },
    "20": {
      "$value": "20px",
      "$type": "dimension",
      "$description": "Spacing 20px"
    },
    "24": {
      "$value": "24px",
      "$type": "dimension",
      "$description": "Spacing 24px"
    },
    "28": {
      "$value": "28px",
      "$type": "dimension",
      "$description": "Spacing 28px"
    },
    "32": {
      "$value": "32px",
      "$type": "dimension",
      "$description": "Spacing 32px"
    },
    "36": {
      "$value": "36px",
      "$type": "dimension",
      "$description": "Spacing 36px"
    },
    "40": {
      "$value": "40px",
      "$type": "dimension",
      "$description": "Spacing 40px"
    },
    "48": {
      "$value": "48px",
      "$type": "dimension",
      "$description": "Spacing 48px"
    },
    "56": {
      "$value": "56px",
      "$type": "dimension",
      "$description": "Spacing 56px"
    },
    "64": {
      "$value": "64px",
      "$type": "dimension",
      "$description": "Spacing 64px"
    },
    "80": {
      "$value": "80px",
      "$type": "dimension",
      "$description": "Spacing 80px"
    },
    "96": {
      "$value": "96px",
      "$type": "dimension",
      "$description": "Spacing 96px"
    },
    "128": {
      "$value": "128px",
      "$type": "dimension",
      "$description": "Spacing 128px"
    },
    "unit": {
      "$value": "4px",
      "$type": "dimension",
      "$description": "Base spacing unit"
    }
  },
  "radius": {
    "sm": {
      "$value": "2px",
      "$type": "dimension",
      "$description": "Border radius sm"
    },
    "md": {
      "$value": "6px",
      "$type": "dimension",
      "$description": "Border radius md"
    },
    "xl": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Border radius xl"
    },
    "2xl": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Border radius 2xl"
    },
    "2xl-2": {
      "$value": "22px",
      "$type": "dimension",
      "$description": "Border radius 2xl-2"
    },
    "full": {
      "$value": "400px",
      "$type": "dimension",
      "$description": "Border radius full"
    },
    "full-2": {
      "$value": "9999px",
      "$type": "dimension",
      "$description": "Border radius full-2"
    }
  },
  "shadow": {
    "sm": {
      "$value": "rgba(0, 0, 0, 0.4) 0px 2px 4px 0px",
      "$type": "shadow",
      "$description": "Shadow elevation sm"
    },
    "md": {
      "$value": "rgba(0, 0, 0, 0.2) 0px 0px 12px 0px inset",
      "$type": "shadow",
      "$description": "Shadow elevation md"
    },
    "subtle": {
      "$value": "rgb(35, 37, 42) 0px 0px 0px 1px inset",
      "$type": "shadow",
      "$description": "Shadow elevation subtle"
    },
    "subtle-2": {
      "$value": "rgba(0, 0, 0, 0.2) 0px 0px 0px 1px",
      "$type": "shadow",
      "$description": "Shadow elevation subtle-2"
    },
    "subtle-3": {
      "$value": "rgba(0, 0, 0, 0.01) 0px 5px 2px 0px, rgba(0, 0, 0, 0.04) 0px 3px 2px 0px, rgba(0, 0, 0, 0.07) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 0px 1px 0px",
      "$type": "shadow",
      "$description": "Shadow elevation subtle-3"
    },
    "xl": {
      "$value": "rgba(8, 9, 10, 0.6) 0px 4px 32px 0px",
      "$type": "shadow",
      "$description": "Shadow elevation xl"
    },
    "subtle-4": {
      "$value": "rgba(255, 255, 255, 0.03) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.04) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.6) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 4px 4px 0px",
      "$type": "shadow",
      "$description": "Shadow elevation subtle-4"
    },
    "subtle-5": {
      "$value": "rgba(0, 0, 0, 0.1) 0px 0px 0px 2px",
      "$type": "shadow",
      "$description": "Shadow elevation subtle-5"
    }
  },
  "surface": {
    "void": {
      "$value": "#08090a",
      "$type": "color",
      "$description": "Surface level 0: Page canvas — the default full-bleed background"
    },
    "carbon": {
      "$value": "#0f1011",
      "$type": "color",
      "$description": "Surface level 1: Card surfaces, product screenshot frames, nav containers"
    },
    "obsidian": {
      "$value": "#161718",
      "$type": "color",
      "$description": "Surface level 2: Elevated panels, deeper nested surfaces"
    },
    "slate": {
      "$value": "#23252a",
      "$type": "color",
      "$description": "Surface level 3: Interactive surface tint, ghost button fills, border-adjacent backgrounds"
    }
  },
  "$extensions": {
    "com.refero.extraction": {
      "url": "https://linear.app",
      "siteName": "Linear",
      "extractedAt": "2026-07-03T02:44:11.708Z",
      "variant": "extended"
    }
  }
}
# Studio Gruhl — Style Reference
> matte-black gallery manifesto

**Theme:** dark

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Studio Gruhl runs on a dark, text-first portfolio language: massive GreedStandard type bleeds edge-to-edge while UI chrome recedes into matte black surfaces. The interface is essentially achromatic — white text, charcoal surfaces, and a muted ash gray — so that case-study video and imagery carry all the chromatic weight. Components are minimal and compact: pill-shaped navigation at 9999px, a 12px radius as the universal workhorse for cards and buttons, and almost no decorative chrome. The work IS the decoration; the framework simply provides a quiet, full-bleed stage.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Bright White | `#ffffff` | `--color-bright-white` | Primary text, hairline borders, nav dividers, icon strokes — white doubles as the divider system in this monochrome dark UI |
| Carbon | `#2e2e30` | `--color-carbon` | Page canvas, card surfaces, neutral filled button background — the dominant surface for the entire dark experience |
| Obsidian | `#18181b` | `--color-obsidian` | Nav bar surface, deeper layered cards, footer base — sits one step below Carbon to create a subtle depth read |
| Ash | `#969696` | `--color-ash` | Muted body text, caption copy, low-emphasis dividers — never used for headings, always for secondary information |
| Pure Black | `#000000` | `--color-pure-black` | Deep border accent on certain buttons and nav edges, used sparingly for a near-invisible structural line |
| Lime Cream | `#eef0b1` | `--color-lime-cream` | Yellow wash for highlight backgrounds, decorative bands, and soft emphasis behind content. |

## Tokens — Typography

### GreedStandard — Sole display and UI typeface. At 80px / weight 700 / line-height 1.00 it becomes the manifesto headline — the entire brand reads off this single oversized moment. At 15-16px / weight 400 it carries navigation, card metadata, and body. The 10px size handles micro labels and index marks. · `--font-greedstandard`
- **Substitute:** Archivo (Google Fonts) for the grotesque DNA; pair with Anton if pure condensed display is needed for the 80px moments
- **Weights:** 400, 700
- **Sizes:** 10px, 15px, 16px, 80px
- **Line height:** 1.00, 1.15, 1.20
- **Role:** Sole display and UI typeface. At 80px / weight 700 / line-height 1.00 it becomes the manifesto headline — the entire brand reads off this single oversized moment. At 15-16px / weight 400 it carries navigation, card metadata, and body. The 10px size handles micro labels and index marks.

### Arial — System fallback for tiny UI labels and icon-adjacent text — appears in only a handful of minor contexts · `--font-arial`
- **Weights:** 400
- **Sizes:** 13px
- **Line height:** 1.20
- **Role:** System fallback for tiny UI labels and icon-adjacent text — appears in only a handful of minor contexts

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 10px | 1.15 | — | `--text-caption` |
| body-sm | — | — | 15px | 1.15 | — | `--text-body-sm` |
| body | — | — | 16px | 1.15 | — | `--text-body` |
| body-lg | — | — | 80px | 1.15 | — | `--text-body-lg` |

## Tokens — Spacing & Shapes

**Density:** compact

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 6 | 6px | `--spacing-6` |
| 8 | 8px | `--spacing-8` |
| 9 | 9px | `--spacing-9` |
| 10 | 10px | `--spacing-10` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 29 | 29px | `--spacing-29` |
| 30 | 30px | `--spacing-30` |
| 32 | 32px | `--spacing-32` |
| 59 | 59px | `--spacing-59` |
| 120 | 120px | `--spacing-120` |

### Border Radius

| Element | Value |
|---------|-------|
| cards | 12px |
| icons | 9px |
| panels | 40px |
| buttons | 12px |
| nav-pills | 9999px |

### Layout

- **Section gap:** 120px
- **Card padding:** 16px
- **Element gap:** 10px

## Components

### Pill Navigation Button
**Role:** Top-bar nav links

9999px border-radius pill, 9px horizontal padding, white 1px border on Carbon (#2e2e30) fill, 15px GreedStandard 400 text in white. The nav bar itself is an Obsidian (#18181b) pill container holding the hamburger, monogram, and contact icon in a single horizontal cluster.

### Neutral Filled Button
**Role:** Primary action when no chromatic accent is available

12px border-radius, Carbon (#2e2e30) fill, 1px Pure Black (#000000) border, 6-8px vertical / 16px horizontal padding, 15px GreedStandard 400 white text. Used for in-content actions like 'More About Us' — reads as a pressed surface, not a colored CTA.

### Ghost White Button
**Role:** Secondary action or outlined link

12px border-radius, transparent fill, 1px Bright White (#ffffff) border, 6-8px vertical / 16px horizontal padding, 15px GreedStandard 400 white text. The 'More About Us' treatment often appears as this ghost variant.

### Manifesto Display Headline
**Role:** Brand-defining oversized type block

80px GreedStandard weight 700, line-height 1.00, all-caps, Bright White (#ffffff) on Carbon canvas. Fills roughly 60% of viewport width and runs 3-4 lines. The signature element of the brand — every page should have at least one such moment.

### Top Navigation Bar
**Role:** Sticky minimal header

Centered horizontal pill, Obsidian (#18181b) fill, 9999px radius, 10px vertical padding, contains hamburger icon (left), S monogram (center), email icon (right). Sits 24px from the top edge, floating above all content.

### Full-Bleed Video Hero
**Role:** Case study opener

Edge-to-edge video block filling ~80% of viewport height with 12px corner radius. Bare playback controls (pause bottom-left, volume + fullscreen bottom-right) in thin white line icons. No title overlay on the video itself — copy lives in the adjacent manifesto block.

### Project Case Study Card
**Role:** Grid item for case study index

Carbon (#2e2e30) surface, 12px border-radius, 16px padding, optional 1px white border at low opacity. Image or video fills the card body; project name and category metadata below in 15px GreedStandard 400 white / Ash (#969696). No elevation, no shadow.

### Floating Info Card
**Role:** Project title overlay on showcase media

Obsidian (#18181b) surface, 12px border-radius, ~16px padding, 24-29px horizontal padding. Contains a 40-48px square icon tile on the left (9px radius), project name in 15px GreedStandard 700 white, one-line description in 13px Ash, and a thin white arrow icon on the right. Anchored near the bottom-center of full-bleed media.

### Stacked Panel Showcase
**Role:** Multi-frame case study progression

Five to six vertical panels of equal width filling the viewport, each a slightly different shade of a single color family (e.g. variations of indigo/purple). Panels are separated by the canvas color, not by borders. Used to show screen sequences or process stages within a single project.

### Icon Tile
**Role:** Project category or app icon container

40-48px square, 9px border-radius, white or Carbon fill, 1px border. Contains a thin line glyph (e.g. the 4-petal cross) at ~50% scale. Pairs with Floating Info Cards as the left-side thumbnail.

### Footer Link Bar
**Role:** Minimal site footer

Carbon canvas, no container. 15px GreedStandard 400 Ash (#969696) text with 29px horizontal padding between links. 1px white or near-black top border. No logo, no social icons, no copyright walls.

### Tag/Label Pill
**Role:** Project category metadata

9999px radius, 6-8px vertical / 12px horizontal padding, 1px white border, 10-13px GreedStandard 400 white text. Always inline with other metadata, never standalone.

## Do's and Don'ts

### Do
- Use GreedStandard at 80px / weight 700 / line-height 1.00 for the one manifesto headline moment on every page — it is the brand's only typographic anchor
- Build every screen on the Carbon (#2e2e30) canvas; Obsidian (#18181b) only for sticky nav and deep layers, Lime Cream (#eef0b1) only for rare inverted sections
- Use 12px border-radius for all functional surfaces (cards, buttons, tiles) and reserve 9999px exclusively for nav pills and inline tags
- Default to 15-16px GreedStandard 400 for body, nav, and card text — never reach for Arial unless a system-fallback is rendering
- Let case study video and imagery run full-bleed with raw edges; contain the work only in floating info cards, not in rounded image frames
- Communicate depth with surface color shifts (Carbon → Obsidian → Lime Cream) and 1px white borders — never with box-shadow
- Keep secondary copy in Ash (#969696); reserve Bright White for headings, active states, and primary metadata

### Don't
- Never introduce a chromatic CTA color — the system has no accent button; actions are neutral filled (#2e2e30) or ghost white outlined
- Never use box-shadow, drop-shadow, or blur on any component — the design is intentionally flat with surface-only elevation
- Never apply gradients to UI chrome or functional components — gradients are reserved for content media and belong inside the video/image, not the frame
- Never break the 12px radius convention for cards or buttons; only nav pills (9999px), icons (9px), and rare showcase panels (40px) deviate
- Never use a light or white page background for the main canvas — Carbon is the only acceptable base; Lime Cream is a rare full-bleed inversion, not a background
- Never replace GreedStandard with a system font for display moments — the custom face at 80px is what makes the manifesto read as Studio Gruhl
- Never add multi-column dashboard layouts or sidebar navigation — the structure is single-column full-bleed scroll with a centered pill nav

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Carbon Canvas | `#2e2e30` | Default page background — every section sits on this unless explicitly inverted |
| 1 | Obsidian Layer | `#18181b` | Sticky nav, deeper cards, and structural zones that need to feel pressed-in from the canvas |
| 2 | Lime Cream Inversion | `#eef0b1` | Full-bleed section accent — rare moments where the entire band flips to a pale lime wash for typographic contrast |
| 3 | Bright White Pop | `#ffffff` | Highest elevation — used for inline chips, floating info cards, or micro-elements that need to cut through the dark surface |

## Elevation

Zero-shadow design. The system communicates depth through surface color shifts alone (Carbon → Obsidian → Lime Cream → White) — no drop shadows, no glow, no blur. A card sitting on the canvas is distinguished only by its 12px radius and a 1px white or near-black border. Components appear stamped onto the surface, not floating above it. This flatness is the design: the visual energy comes from the work and the type, not from layered UI chrome.

## Imagery

Full-bleed video and photography dominate — case studies open with edge-to-edge loops (e.g. the Nike swoosh on warm amber gradient) that fill 80-100% of viewport height. Imagery is always raw-edged or masked with the canvas; no rounded photo treatments, no contained thumbnails. The hero is a video player with minimal chrome (pause, mute, fullscreen icons at corners). Photography within cards tends to be tight product or motion crops on neutral backgrounds. Iconography is minimal: a stylized S monogram for the wordmark, a 4-petal cross glyph for project categories, and thin line icons for nav controls. The interface contains no decorative illustration — the case study media is the only visual content.

## Layout

Full-bleed portfolio structure with zero page max-width. The page is a vertical scroll of single-screen sections, each taking up most of the viewport. The hero is a full-bleed video with a floating pill nav anchored top-center. Below, a manifesto block runs massive left-aligned type against the dark canvas with extreme negative space. Case studies appear as full-bleed image or video bands, often with a floating info card overlaid near the bottom edge. Some case studies use a stacked vertical panel layout (5-6 columns of slightly different shades) to show sequence or progress. Navigation is a single horizontal pill at the top — no sidebar, no mega-menu. Density is intentionally sparse between work, but each work piece is presented at maximum scale with no surrounding scaffolding.

## Agent Prompt Guide

Quick Color Reference
- text: #ffffff (Bright White)
- background: #2e2e30 (Carbon)
- nav surface: #18181b (Obsidian)
- muted text / border: #969696 (Ash)
- accent surface: #eef0b1 (Lime Cream, rare inversion only)
- primary action: #2e2e30 (filled action)

3-5 Example Component Prompts

1. Build the top navigation bar: an Obsidian (#18181b) pill with 9999px radius, centered horizontally, 10px vertical padding. Inside it, three elements evenly spaced — a hamburger icon on the left, an S monogram in the center, an email icon on the right, all rendered in thin white 1px strokes.

2. Build the manifesto headline block: a Carbon (#2e2e30) full-bleed section with no max-width. Headline in 80px GreedStandard weight 700, line-height 1.00, all-caps, white (#ffffff), left-aligned, occupying ~60% of viewport width across 3-4 lines. Below, a ghost white button (12px radius, 1px white border, transparent fill, 15px GreedStandard 400 white text, 8px 16px padding) labeled 'More About Us'.

3. Build a floating info card: a 16px-padded Obsidian (#18181b) surface, 12px border-radius, ~420px wide. On the left, a 48px square icon tile (9px radius, white fill, thin 4-petal glyph inside). Center, a two-line stack: 'PERFORMULA' in 15px GreedStandard 700 white, then 'A new brand design system for the nutrition start-up' in 13px Ash (#969696). On the right, a thin white right-arrow icon.

4. Build a full-bleed video hero: edge-to-edge, ~80vh, 12px corner radius. Carbon (#2e2e30) base with video content filling. Bottom-left: pause icon in thin white stroke. Bottom-right: volume and fullscreen icons, same style. No title, no overlay text.

5. Build the stacked panel showcase: six vertical columns of equal width filling the viewport on Carbon (#2e2e30) canvas, each panel a different shade of indigo-purple (from #3a3a5c to #5c5c8a, evenly graduated left to right). Panels are separated only by 1-2px gaps of the canvas color, not by borders. No content inside the panels — the color variation IS the content.

## Similar Brands

- **Pentagram** — Same text-first, monochromatic dark canvas approach where the work and oversized typography carry all the visual energy
- **Studio Dumbar** — Identical philosophy of letting case study color and media dominate while UI chrome stays restrained and achromatic
- **&Walsh** — Full-bleed dark portfolio with massive display type and zero decorative UI scaffolding around the work
- **Koto** — Brand studio aesthetic with compact UI, minimal chromatic accents, and oversized custom display type as the identity anchor
- **Mast Studio** — Creative studio that pairs dark surfaces with single large display type and floats minimal info cards over full-bleed case study media

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-bright-white: #ffffff;
  --color-carbon: #2e2e30;
  --color-obsidian: #18181b;
  --color-ash: #969696;
  --color-pure-black: #000000;
  --color-lime-cream: #eef0b1;

  /* Typography — Font Families */
  --font-greedstandard: 'GreedStandard', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-arial: 'Arial', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 10px;
  --leading-caption: 1.15;
  --text-body-sm: 15px;
  --leading-body-sm: 1.15;
  --text-body: 16px;
  --leading-body: 1.15;
  --text-body-lg: 80px;
  --leading-body-lg: 1.15;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-9: 9px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-29: 29px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-59: 59px;
  --spacing-120: 120px;

  /* Layout */
  --section-gap: 120px;
  --card-padding: 16px;
  --element-gap: 10px;

  /* Border Radius */
  --radius-lg: 9px;
  --radius-xl: 12px;
  --radius-3xl: 40px;
  --radius-full: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-icons: 9px;
  --radius-panels: 40px;
  --radius-buttons: 12px;
  --radius-nav-pills: 9999px;

  /* Surfaces */
  --surface-carbon-canvas: #2e2e30;
  --surface-obsidian-layer: #18181b;
  --surface-lime-cream-inversion: #eef0b1;
  --surface-bright-white-pop: #ffffff;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-bright-white: #ffffff;
  --color-carbon: #2e2e30;
  --color-obsidian: #18181b;
  --color-ash: #969696;
  --color-pure-black: #000000;
  --color-lime-cream: #eef0b1;

  /* Typography */
  --font-greedstandard: 'GreedStandard', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-arial: 'Arial', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 10px;
  --leading-caption: 1.15;
  --text-body-sm: 15px;
  --leading-body-sm: 1.15;
  --text-body: 16px;
  --leading-body: 1.15;
  --text-body-lg: 80px;
  --leading-body-lg: 1.15;

  /* Spacing */
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-9: 9px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-29: 29px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-59: 59px;
  --spacing-120: 120px;

  /* Border Radius */
  --radius-lg: 9px;
  --radius-xl: 12px;
  --radius-3xl: 40px;
  --radius-full: 9999px;
}
```
@theme {
  /* Colors */
  --color-bright-white: #ffffff;
  --color-carbon: #2e2e30;
  --color-obsidian: #18181b;
  --color-ash: #969696;
  --color-pure-black: #000000;
  --color-lime-cream: #eef0b1;

  /* Typography */
  --font-greedstandard: 'GreedStandard', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-arial: 'Arial', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 10px;
  --leading-caption: 1.15;
  --text-body-sm: 15px;
  --leading-body-sm: 1.15;
  --text-body: 16px;
  --leading-body: 1.15;
  --text-body-lg: 80px;
  --leading-body-lg: 1.15;

  /* Spacing */
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-9: 9px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-29: 29px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-59: 59px;
  --spacing-120: 120px;

  /* Border Radius */
  --radius-lg: 9px;
  --radius-xl: 12px;
  --radius-3xl: 40px;
  --radius-full: 9999px;
}
:root {
  /* Colors */
  --color-bright-white: #ffffff;
  --color-carbon: #2e2e30;
  --color-obsidian: #18181b;
  --color-ash: #969696;
  --color-pure-black: #000000;
  --color-lime-cream: #eef0b1;

  /* Typography — Font Families */
  --font-greedstandard: 'GreedStandard', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-arial: 'Arial', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 10px;
  --leading-caption: 1.15;
  --text-body-sm: 15px;
  --leading-body-sm: 1.15;
  --text-body: 16px;
  --leading-body: 1.15;
  --text-body-lg: 80px;
  --leading-body-lg: 1.15;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-9: 9px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-29: 29px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-59: 59px;
  --spacing-120: 120px;

  /* Layout */
  --section-gap: 120px;
  --card-padding: 16px;
  --element-gap: 10px;

  /* Border Radius */
  --radius-lg: 9px;
  --radius-xl: 12px;
  --radius-3xl: 40px;
  --radius-full: 9999px;

  /* Named Radii */
  --radius-cards: 12px;
  --radius-icons: 9px;
  --radius-panels: 40px;
  --radius-buttons: 12px;
  --radius-nav-pills: 9999px;

  /* Surfaces */
  --surface-carbon-canvas: #2e2e30;
  --surface-obsidian-layer: #18181b;
  --surface-lime-cream-inversion: #eef0b1;
  --surface-bright-white-pop: #ffffff;
}
{
  "color": {
    "bright-white": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Bright White — Primary text, hairline borders, nav dividers, icon strokes — white doubles as the divider system in this monochrome dark UI"
    },
    "carbon": {
      "$value": "#2e2e30",
      "$type": "color",
      "$description": "Carbon — Page canvas, card surfaces, neutral filled button background — the dominant surface for the entire dark experience"
    },
    "obsidian": {
      "$value": "#18181b",
      "$type": "color",
      "$description": "Obsidian — Nav bar surface, deeper layered cards, footer base — sits one step below Carbon to create a subtle depth read"
    },
    "ash": {
      "$value": "#969696",
      "$type": "color",
      "$description": "Ash — Muted body text, caption copy, low-emphasis dividers — never used for headings, always for secondary information"
    },
    "pure-black": {
      "$value": "#000000",
      "$type": "color",
      "$description": "Pure Black — Deep border accent on certain buttons and nav edges, used sparingly for a near-invisible structural line"
    },
    "lime-cream": {
      "$value": "#eef0b1",
      "$type": "color",
      "$description": "Lime Cream — Yellow wash for highlight backgrounds, decorative bands, and soft emphasis behind content."
    }
  },
  "font": {
    "greedstandard": {
      "$value": "GreedStandard",
      "$type": "fontFamily",
      "$description": "Sole display and UI typeface. At 80px / weight 700 / line-height 1.00 it becomes the manifesto headline — the entire brand reads off this single oversized moment. At 15-16px / weight 400 it carries navigation, card metadata, and body. The 10px size handles micro labels and index marks."
    },
    "arial": {
      "$value": "Arial",
      "$type": "fontFamily",
      "$description": "System fallback for tiny UI labels and icon-adjacent text — appears in only a handful of minor contexts"
    }
  },
  "typography": {
    "xs": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "10px",
        "fontWeight": 700,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step xs at 10px"
    },
    "sm": {
      "$value": {
        "fontFamily": "Arial",
        "fontSize": "13px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step sm at 13px"
    },
    "base": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "15px",
        "fontWeight": 700,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base at 15px"
    },
    "base-2": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-2 at 16px"
    },
    "base-3": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "16px",
        "fontWeight": 400,
        "lineHeight": 1.15,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-3 at 16px"
    },
    "base-4": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "16px",
        "fontWeight": 700,
        "lineHeight": 1.2,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step base-4 at 16px"
    },
    "5xl": {
      "$value": {
        "fontFamily": "GreedStandard",
        "fontSize": "80px",
        "fontWeight": 700,
        "lineHeight": 1,
        "letterSpacing": "0em"
      },
      "$type": "typography",
      "$description": "Typography step 5xl at 80px"
    }
  },
  "spacing": {
    "6": {
      "$value": "6px",
      "$type": "dimension",
      "$description": "Spacing 6px"
    },
    "8": {
      "$value": "8px",
      "$type": "dimension",
      "$description": "Spacing 8px"
    },
    "9": {
      "$value": "9px",
      "$type": "dimension",
      "$description": "Spacing 9px"
    },
    "10": {
      "$value": "10px",
      "$type": "dimension",
      "$description": "Spacing 10px"
    },
    "12": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Spacing 12px"
    },
    "16": {
      "$value": "16px",
      "$type": "dimension",
      "$description": "Spacing 16px"
    },
    "24": {
      "$value": "24px",
      "$type": "dimension",
      "$description": "Spacing 24px"
    },
    "28": {
      "$value": "28px",
      "$type": "dimension",
      "$description": "Spacing 28px"
    },
    "29": {
      "$value": "29px",
      "$type": "dimension",
      "$description": "Spacing 29px"
    },
    "30": {
      "$value": "30px",
      "$type": "dimension",
      "$description": "Spacing 30px"
    },
    "32": {
      "$value": "32px",
      "$type": "dimension",
      "$description": "Spacing 32px"
    },
    "59": {
      "$value": "59px",
      "$type": "dimension",
      "$description": "Spacing 59px"
    },
    "120": {
      "$value": "120px",
      "$type": "dimension",
      "$description": "Spacing 120px"
    }
  },
  "radius": {
    "lg": {
      "$value": "9px",
      "$type": "dimension",
      "$description": "Border radius lg"
    },
    "xl": {
      "$value": "12px",
      "$type": "dimension",
      "$description": "Border radius xl"
    },
    "3xl": {
      "$value": "40px",
      "$type": "dimension",
      "$description": "Border radius 3xl"
    },
    "full": {
      "$value": "9999px",
      "$type": "dimension",
      "$description": "Border radius full"
    }
  },
  "surface": {
    "carbon-canvas": {
      "$value": "#2e2e30",
      "$type": "color",
      "$description": "Surface level 0: Default page background — every section sits on this unless explicitly inverted"
    },
    "obsidian-layer": {
      "$value": "#18181b",
      "$type": "color",
      "$description": "Surface level 1: Sticky nav, deeper cards, and structural zones that need to feel pressed-in from the canvas"
    },
    "lime-cream-inversion": {
      "$value": "#eef0b1",
      "$type": "color",
      "$description": "Surface level 2: Full-bleed section accent — rare moments where the entire band flips to a pale lime wash for typographic contrast"
    },
    "bright-white-pop": {
      "$value": "#ffffff",
      "$type": "color",
      "$description": "Surface level 3: Highest elevation — used for inline chips, floating info cards, or micro-elements that need to cut through the dark surface"
    }
  },
  "$extensions": {
    "com.refero.extraction": {
      "url": "https://www.studiogruhl.com",
      "siteName": "Studio Gruhl",
      "extractedAt": "2026-06-03T20:11:01.058Z",
      "variant": "extended"
    }
  }
}