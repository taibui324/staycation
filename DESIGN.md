# Stays — Airbnb Design System

> **Source:** Airbnb Design System (VoltAgent/awesome-design-md)
> Reference: https://github.com/VoltAgent/awesome-design-md/tree/main/design-md/airbnb/
> **Purpose:** Master design token reference for Stays app frontend implementation

---

## 1. Color Palette

### Primary Brand
| Name | Hex | Token |
|------|-----|-------|
| Rausch Red | `#ff385c` | `--airbnb-brand` |
| Deep Rausch | `#e00b41` | `--airbnb-brand-hover` |
| Error Red | `#c13515` | `--airbnb-error` |
| Error Dark | `#b32505` | `--airbnb-error-hover` |

### Premium Tiers (for future use)
| Name | Hex | Token |
|------|-----|-------|
| Luxe Purple | `#460479` | `--airbnb-luxe` |
| Plus Magenta | `#92174d` | `--airbnb-plus` |

### Text Scale
| Name | Hex | Token |
|------|-----|-------|
| Near Black | `#222222` | `--airbnb-text` |
| Focused Gray | `#3f3f3f` | `--airbnb-text-focused` |
| Secondary Gray | `#6a6a6a` | `--airbnb-text-secondary` |
| Disabled | `rgba(0,0,0,0.24)` | `--airbnb-text-disabled` |
| Link Disabled | `#929292` | `--airbnb-text-link-disabled` |

### Interactive & Surface
| Name | Hex | Use |
|------|-----|-----|
| Legal Blue | `#428bff` | Legal links |
| Border Gray | `#c1c1c1` | Borders, dividers |
| Light Surface | `#f2f2f2` | Nav buttons, secondary surfaces, chips |
| Pure White | `#ffffff` | Page canvas, backgrounds, cards |

### App-Specific
| Name | Hex | Use |
|------|-----|-----|
| Booking.com | `#003580` | Booking.com booking blocks |
| Content Tag | `#10B981` | Content category tag/chip |
| Operations Tag | `#F59E0B` | Operations category tag/chip |
| Review Tag | `#8B5CF6` | Review category tag/chip |
| Success | `#10B981` | Positive delta arrows, success states |

### Dark Mode Variants
| Name | Hex | Use |
|------|-----|-----|
| Dark Background | `#1a1a1a` | Sidebar, modal overlays |
| Dark Surface | `#2a2a2a` | Dark cards, dark inputs |
| Dark Text | `#f0f0f0` | Text on dark backgrounds |
| Dark Border | `#3a3a3a` | Borders on dark surfaces |

---

## 2. Typography

### Font
- **Primary:** Airbnb Cereal VF (custom variable font)
- **Fallbacks:** `Circular, -apple-system, system-ui, Roboto, Helvetica Neue`
- **OpenType Feature:** `"salt"` — stylistic alternates for badges and captions
- **Weights:** 500–700 only. Never use thin weights (300, 400 for headings).

### Type Scale
| Role | Size | Weight | Line Height | Letter Spacing | Usage |
|------|------|--------|-------------|----------------|-------|
| Section Heading | 28px / 1.75rem | 700 | 1.43 | normal | Page titles, hero text |
| Card Heading | 22px / 1.38rem | 600 | 1.18 | -0.44px | Card titles, panel headers |
| Card Heading Medium | 22px / 1.38rem | 500 | 1.18 | -0.44px | Lighter card variant |
| Sub-heading | 21px / 1.31rem | 700 | 1.43 | normal | Bold sub-sections |
| Feature Title | 20px / 1.25rem | 600 | 1.20 | -0.18px | Feature headings, column names |
| UI Medium | 16px / 1.00rem | 500 | 1.25 | normal | Nav items, emphasis |
| UI Semibold | 16px / 1.00rem | 600 | 1.25 | normal | Strong emphasis |
| Button | 16px / 1.00rem | 500 | 1.25 | normal | Button labels |
| Body | 14px / 0.88rem | 400 | 1.43 | normal | Body text, descriptions |
| Body Medium | 14px / 0.88rem | 500 | 1.29 | normal | Medium body weight |
| Caption Salt | 14px / 0.88rem | 600 | 1.43 | normal | Captions (salt feature) |
| Small | 13px / 0.81rem | 400 | 1.23 | normal | Descriptions, timestamps |
| Tag | 12px / 0.75rem | 400–700 | 1.33 | normal | Tags, price labels |
| Badge | 11px / 0.69rem | 600 | 1.18 | normal | Status badges, chips (salt feature) |
| Micro Uppercase | 8px / 0.50rem | 700 | 1.25 | +0.32px | Uppercase labels |

---

## 3. Spacing System

**Base unit:** `8px`

**Full scale:** `2, 3, 4, 6, 8, 10, 11, 12, 15, 16, 22, 24, 32, 48, 64px`

**Simplified for app use:** `4, 8, 12, 16, 24, 32, 48, 64px`

| Token | Value |
|-------|-------|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--space-12` | 48px |
| `--space-16` | 64px |

---

## 4. Border Radius

| Token | Value | Use |
|-------|-------|-----|
| `--radius-sm` | 4px | Subtle elements, dividers |
| `--radius-md` | 8px | Buttons, inputs |
| `--radius-lg` | 14px | Badges, chips |
| `--radius-xl` | 20px | Cards, listing cards |
| `--radius-2xl` | 32px | Large containers, search bar |
| `--radius-full` | 50% | Circular controls, avatars, nav buttons |

---

## 5. Shadow System

### Card Shadow (3-layer stack)
```css
box-shadow:
  rgba(0,0,0,0.02) 0px 0px 0px 1px,
  rgba(0,0,0,0.04) 0px 2px 6px,
  rgba(0,0,0,0.1) 0px 4px 8px;
```
Token: `--shadow-card`

### Hover Shadow (interactive lift)
```css
box-shadow: rgba(0,0,0,0.08) 0px 4px 12px;
```
Token: `--shadow-hover`

### Focus Ring
```css
box-shadow: 0 0 0 2px var(--ring-color);
```
- Default ring color: `--airbnb-brand` (`#ff385c`)
- On circular controls: also `scale(0.92)` on focus

### Error Focus Ring
```css
box-shadow: 0 0 0 2px #c13515;
```
Token: `--shadow-error-ring`

---

## 6. Elevation Levels

| Level | Shadow | Use |
|-------|--------|-----|
| Flat (0) | none | Page background, text |
| Card (1) | `--shadow-card` (3-layer stack) | Listing cards, panels |
| Hover (2) | `--shadow-hover` | Button hover, interactive lift |
| Active/Focus (3) | `--shadow-card` + focus ring | Active/focused elements |

---

## 7. Component Styles

### Buttons

**Primary Dark Button:**
```css
background: #222222;
color: #ffffff;
padding: 0 24px;      /* 24px horizontal, ~12px vertical */
border-radius: 8px;
height: 48px;
font-size: 16px;
font-weight: 500;
transition: box-shadow 0.2s;
```
Hover: `box-shadow: rgba(0,0,0,0.08) 0px 4px 12px`
Focus: `0 0 0 2px var(--airbnb-brand)`

**Primary Brand Button:**
```css
background: #ff385c;   /* Rausch Red */
color: #ffffff;
border-radius: 8px;
height: 48px;
padding: 0 24px;
font-size: 16px;
font-weight: 500;
```
Hover: `#e00b41` (Deep Rausch)

**Outlined Button:**
```css
background: transparent;
border: 1px solid #c1c1c1;
color: #222222;
border-radius: 8px;
height: 48px;
padding: 0 24px;
font-size: 16px;
font-weight: 500;
```

**Ghost/Text Button:**
```css
background: transparent;
color: #ff385c;        /* Rausch Red for text buttons */
font-size: 16px;
font-weight: 500;
border-radius: 8px;
padding: 8px 16px;
```

**Circular Nav Button:**
```css
background: #f2f2f2;
color: #222222;
width: 40px;
height: 40px;
border-radius: 50%;
```
Hover: `box-shadow` + `translateX` if directional
Focus: `scale(0.92)` + white border ring

### Cards
```css
background: #ffffff;
border-radius: 20px;
box-shadow: --shadow-card;
```
Gap between cards: `--space-6` (24px)

### Pills / Chips
```css
background: #f2f2f2;
border-radius: 14px;
font-size: 12px;
font-weight: 400–700;
padding: 4px 12px;
```
Status pills (active): `--airbnb-brand` background, white text

### Search Bar / Large Input
```css
background: #ffffff;
border-radius: 32px;
box-shadow: --shadow-card;
padding: 12px 24px;
font-size: 16px;
```
Focus: error tint background + `0 0 0 2px` ring

### Form Inputs
```css
background: #ffffff;
border: 1px solid #c1c1c1;
border-radius: 8px;
padding: 10px 16px;
font-size: 14px;
color: #222222;
```
Focus: `0 0 0 2px` ring `--airbnb-brand`
Error state: `0 0 0 2px #c13515`

### Badges
```css
background: #f2f2f2;
border-radius: 14px;
font-size: 11px;
font-weight: 600;
padding: 2px 8px;
/* Use "salt" font feature for stylistic alternates */
```
Platform badges: colored background (Airbnb=coral, Booking.com=navy, etc.), white text

### Avatar
```css
width: 40px;
height: 40px;
border-radius: 50%;
background: #f2f2f2;   /* fallback if no photo */
/* object-fit: cover if photo present */
```
Sizes: `32px` (small), `40px` (default), `56px` (large)

### Slide-out Panel (Detail Panels)
```css
background: #ffffff;
width: 400px;          /* desktop */
height: 100vh;
border-radius: 20px 0 0 20px;  /* left-side rounded when from right */
box-shadow: -4px 0 24px rgba(0,0,0,0.15);  /* left shadow */
padding: 24px;
```
Mobile: `width: 100%`, `border-radius: 0`

---

## 8. Responsive Breakpoints

| Name | Width | Grid Columns |
|------|-------|--------------|
| Mobile S | <375px | 1 column |
| Mobile | 375–550px | 1–2 columns |
| Tablet S | 550–744px | 2 columns |
| Tablet | 744–950px | 3 columns |
| Desktop S | 950–1128px | 4 columns |
| Desktop | 1128–1440px | 5 columns |
| Large | 1440–1920px | 6 columns |
| Ultra-wide | >1920px | max-width container |

**Simplified breakpoints for app:**
| Token | Width |
|-------|-------|
| `--bp-mobile` | <550px |
| `--bp-tablet` | 550–950px |
| `--bp-desktop` | 950–1440px |
| `--bp-large` | >1440px |

---

## 9. Layout Rules

### Page Layout
- Sidebar (collapsible): 240px wide on desktop, hidden on mobile
- Main content: fluid, max-width 1440px centered
- Page padding: `--space-6` (24px) on mobile, `--space-8` (32px) on desktop

### Card Grid
- Gap: `--space-6` (24px)
- Card padding: `--space-6` (24px)
- Card border-radius: `--radius-xl` (20px)

### Spacing Philosophy
- Travel-magazine spacing — generous whitespace
- Never crowd elements — prefer extra `--space-4` over tight layouts
- Section spacing: `--space-8` to `--space-12` between major sections

---

## 10. DO / DON'T

### DO
- Use `#222222` (warm near-black) for text — never pure `#000000`
- Apply Rausch Red `#ff385c` only for CTAs and brand moments
- Use Airbnb Cereal VF at weight **500–700**
- Apply the **three-layer card shadow** for elevated surfaces
- Use **generous radius**: `8px` buttons, `20px` cards, `50%` controls
- Apply **negative letter-spacing** on headings (`-0.18px` to `-0.44px`)
- Use **circular buttons** for carousel/navigation controls
- Keep page canvas **pure white** `#ffffff`
- Use **warm grays** (`#6a6a6a`) for secondary text

### DON'T
- Use pure black `#000000` for text
- Apply Rausch Red to large surfaces (only CTAs)
- Use thin weights (`300`, `400`) for headings
- Use heavy shadows (`>0.1` opacity on primary layer)
- Use sharp corners (`0–4px`) on cards
- Override the palette token system
- Use `font-weight: 300` anywhere in the UI

---

## 11. Quick Reference Tokens

```css
/* Colors */
--airbnb-brand: #ff385c;
--airbnb-brand-hover: #e00b41;
--airbnb-text: #222222;
--airbnb-text-secondary: #6a6a6a;
--airbnb-text-disabled: rgba(0,0,0,0.24);
--airbnb-bg: #ffffff;
--airbnb-surface: #f2f2f2;
--airbnb-border: #c1c1c1;
--airbnb-booking: #003580;
--airbnb-content: #10B981;
--airbnb-ops: #F59E0B;
--airbnb-review: #8B5CF6;
--airbnb-dark-bg: #1a1a1a;
--airbnb-dark-text: #f0f0f0;
--airbnb-dark-border: #3a3a3a;

/* Typography */
--font-family: 'Airbnb Cereal', 'Circular', -apple-system, system-ui, Roboto, 'Helvetica Neue', sans-serif;
--text-section: 28px/700;
--text-card: 22px/600;
--text-feature: 20px/600;
--text-ui: 16px/500;
--text-body: 14px/400;
--text-small: 13px/400;
--text-tag: 12px;
--text-badge: 11px/600;

/* Spacing */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-6: 24px;
--space-8: 32px;
--space-12: 48px;

/* Radius */
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 14px;
--radius-xl: 20px;
--radius-2xl: 32px;
--radius-full: 50%;

/* Shadows */
--shadow-card: rgba(0,0,0,0.02) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 2px 6px, rgba(0,0,0,0.1) 0px 4px 8px;
--shadow-hover: rgba(0,0,0,0.08) 0px 4px 12px;
--shadow-error: 0 0 0 2px #c13515;
```
