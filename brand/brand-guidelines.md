# MUDQOW SOLUTIONS: Final Brand Identity Guidelines

**Version:** 2.0 (Final, Client-Approved Direction)  
**Approved Palette:** **Studio Forest & Signal Lime** (`#14332A` / `#101D18` / `#C7F040` / Stone Cream ramp)  
**Approved Logo:** **Pure Typographic Wordmark Lockup** (`MUDQOW` stacked over a Signal Lime accent rule and tracked `SOLUTIONS`)  
**Primary Service Anchor:** **02 Commercial Print & Design** (alongside Academic & Final-Year Support and Printers/Laptops)

---

## 1. Brand Strategy & Positioning

**MUDQOW SOLUTIONS** is a modern print-craft, academic support, and office-tech studio built for **final-year students, researchers, businesses, and walk-in clients**. We replace scattered vendors and rushed printing with one disciplined studio: commercial printing, PVC ID cards, flyers, large-format banners, ethical clearance prep, plagiarism screening, proofreading, hardcover thesis binding, printers, and laptops under one roof.

### Primary Tagline
> **Print with precision. Graduate and grow with confidence.**

### Brand Archetype & Core Voice
- **Archetype:** *The Precision Craftsperson + Reliable Advisor*
- **Tone:** Clear, direct, calm under deadline, craft-literate, discreet, and confidential.
- **Academic Integrity Rule:** Always position proofreading, writing support, plagiarism checks, and ethical clearance prep as confidential, ethical academic support aligned with institutional requirements.

---

## 2. Service Architecture (3 Core Pillars)

| Pillar | Positioning | Included Services |
| :--- | :--- | :--- |
| **01 Academic & Final-Year** | Clear requirements. Clean drafts. Defense-ready delivery. | Final-year clearance support, plagiarism check & screening, ethical clearance / research ethics prep, project proofreading & writing support, hardcover thesis binding, departmental handbooks |
| **02 Commercial Print & Design *(Primary Anchor)*** | Sharp color, clean trims, delivered on schedule. | General & bulk printing, PVC staff/student/event ID cards, flyer & poster design/print, roll-up banners & large-format print, brochures, certificates & custom jobs |
| **03 Printers, Laptops & Tech** | Reliable machines matched to your actual workload. | Student, home & office printers, vetted laptops & workstations, matching toners, inks, paper stocks & setup advisory |

---

## 3. Approved Color System: Studio Forest & Signal Lime

All digital tokens are defined in OKLCH inside [tokens.css](./tokens.css). Components consume **semantic aliases only** (`--background`, `--foreground`, `--primary`, `--accent`, `--border`, etc.).

### Core Brand Colors
| Role | Name | HEX | OKLCH | Approx. CMYK | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Primary | **Studio Forest** | `#14332A` | `oklch(0.29 0.048 164)` | `84, 48, 66, 58` | Light-mode primary CTAs, anchor panels, print flyers, thesis cloth cover |
| Accent | **Signal Lime** | `#C7F040` | `oklch(0.89 0.20 124)` | `26, 0, 88, 0` | Wordmark accent rule, badges, dark-mode CTAs, banner CTA footer |
| Deep Ink | **Deep Pine** | `#101D18` | `oklch(0.206 0.022 162)` | `78, 54, 66, 76` | Display headlines, dark-mode canvas, signage base, ID backs |

> **Print Production Note:** Always request a physical vinyl or spot-ink proof for **Signal Lime (`#C7F040`)** on banners and large-format signage, as vibrant lime shifts slightly softer in standard 4-color CMYK.

### 10-Step Neutral Ramp (Warm Stone Cream → Deep Pine)
| Step | Name | HEX | OKLCH |
| :--- | :--- | :--- | :--- |
| `50` | Stone Cream | `#F6F5F0` | `oklch(0.968 0.008 100)` |
| `100` | Linen Card | `#ECEAE2` | `oklch(0.936 0.010 100)` |
| `200` | Warm Rule | `#DBD8CC` | `oklch(0.880 0.014 102)` |
| `300` | Stone Edge | `#C4C0B2` | `oklch(0.806 0.016 102)` |
| `400` | Moss Gray | `#969487` | `oklch(0.662 0.015 105)` |
| `500` | Bark Muted | `#6B6D62` | `oklch(0.528 0.014 115)` |
| `600` | Olive Ink | `#4C5148` | `oklch(0.422 0.014 128)` |
| `700` | Pine Rule | `#343C34` | `oklch(0.342 0.016 142)` |
| `800` | Forest Card | `#1F2D27` | `oklch(0.274 0.020 158)` |
| `900` | Deep Pine | `#101D18` | `oklch(0.206 0.022 162)` |

*Hardcover Thesis Utility Color:* Metallic Gold Foil (`#C89B3C`) is permitted strictly for foil stamping on dark cloth hardcover thesis covers and thesis delivery marks.

---

## 4. Official Logo System (Wordmark Only)

- **Primary Lockup:** Bold `MUDQOW` (`Space Grotesk` 700, `-0.03em`) centered above a crisp `Signal Lime` (`#C7F040`) horizontal bar and tracked `SOLUTIONS` (`Space Grotesk` 500, uppercase, `+0.18em`).
- **Approved Surface Variants:**
  1. **Light / Paper Surface (Primary):** Deep Pine `MUDQOW` + Signal Lime rule + Olive Ink `SOLUTIONS` on white or Stone Cream.
  2. **Dark / Signage Surface:** Stone Cream `MUDQOW` + Signal Lime rule + Warm Rule `SOLUTIONS` on Deep Pine (`#101D18`).
  3. **Accent / Banner Surface:** Stone Cream `MUDQOW` + Signal Lime rule + Stone Cream `SOLUTIONS` on Studio Forest (`#14332A`).
  4. **One-Color / Foil:** Solid black on receipts/stamps, or metallic gold foil (`#C89B3C`) on dark covers.
- **Clearspace:** Minimum `1×` height of the letter `M` on all four sides.
- **Minimum Size:** `110px` width on screen · `28mm` width in print (PVC ID cards, pens, business cards).
- **Wordmark-Only Rule:** Do not pair unofficial monogram icons or stock emblems beside `MUDQOW`.

---

## 5. Typography System

Strictly **2 font families** (variable Google Fonts):
- **Display & Headings:** `Space Grotesk` (weights `500`, `700`)
- **Body, UI & Pricing Tables:** `Inter` (weights `400`, `500`, `600`, `tabular-nums` on figures)

| Token | Role | Desktop / Mobile | Line Height | Tracking | Weight | Font |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-3xl` | Hero Display `H1` | `60px / 38px` | `1.04` | `-0.03em` | `700` | Space Grotesk |
| `--text-2xl` | Section Title `H2` | `40px / 30px` | `1.10` | `-0.025em` | `700` | Space Grotesk |
| `--text-xl` | Card / Pillar Title `H3` | `28px / 24px` | `1.20` | `-0.02em` | `500` | Space Grotesk |
| `--text-lg` | Lead Intro | `20px / 18px` | `1.45` | `-0.01em` | `400` | Inter |
| `--text-base` | Body Copy | `16px / 16px` | `1.60` | `0em` | `400` | Inter |
| `--text-sm` | Nav, Buttons, Captions | `14px / 14px` | `1.45` | `0em` | `500` | Inter |
| `--text-xs` | Micro Labels & Badges | `12px / 12px` | `1.35` | `+0.08em` | `500` | Space Grotesk |

---

## 6. Design Tokens, Collateral & Deliverables

### Source Files
- **Lunacy Master Brand Book (5 Pages):** [MUDQOW-SOLUTIONS-Brand-Design.free](./MUDQOW-SOLUTIONS-Brand-Design.free)
  1. `01 Brand Cover & Strategy`
  2. `02 Color System & Typography`
  3. `03 Official Logo & Usage Rules`
  4. `04 Print Collateral & Packaging` (PVC ID Card, Hardcover Thesis + Delivery Sleeve, A4/A5 Flyer, Roll-Up Banner Stand)
  5. `05 Digital & Stationery System` (Business Card, Letterhead/Invoice/Receipt, 1:1 Social/WhatsApp Post, UI Component Tokens)
- **Exported PDF Presentation:** [MUDQOW-SOLUTIONS-Brand-Design.pdf](./MUDQOW-SOLUTIONS-Brand-Design.pdf)
- **CSS Design Tokens:** [tokens.css](./tokens.css)
- **Icon/Asset Token Lock:** [../icons8.json](../icons8.json)

### Print Collateral Specifications
- **Business Card:** `85 × 55 mm`, 350gsm matte laminated, Deep Pine front + crisp white back with QR quote link.
- **PVC ID Card:** CR80 (`85.6 × 54 mm`), rounded corners, Deep Pine header band, Signal Lime bottom stripe, QR verification back.
- **Hardcover Thesis Delivery Sleeve:** Matte cream band with Signal Lime edge stripe wrapped around finished cloth-bound theses (never stamped over required academic cover text).
- **Roll-Up Banner:** `85 × 200 cm` Deep Pine body with Signal Lime top edge & WhatsApp QR footer.
- **Social / WhatsApp Promo Post:** `1080 × 1080 px` Studio Forest frame, 1 Signal Lime pill + 1 Signal Lime CTA.
- **Invoices & Clearance Receipts:** Clean black/Deep Pine print-safe A4 layout with `tabular-nums`, order ref, QC stamp box, and confidentiality notice.
