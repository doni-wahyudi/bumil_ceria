# Bumil Ceria: Character & Cartoon Illustration Style Guide

This guide locks the visual rules, character designs, color palette, and prompt formulas for every illustration in **Bumil Ceria**. Follow these rules whenever generating or commissioning new artwork so every screen feels like it belongs to the same illustrated Indonesian Buku KIA storybook.

---

## 1. Core Art Direction

- **Visual Genre:** Warm Indonesian storybook flat-cel cartoon illustration.
- **Line Work:** Crisp, hand-drawn, medium-weight warm espresso outlines (`#3B2F2F`), slightly organic and rounded at ends. Never pure black `#000000`, never jagged pixel lines, never sketchy rough cross-hatching.
- **Shading & Texture:** Clean 2-tone flat-cel shading with one gentle warm highlight and subtle soft matte paper warmth. Soft circular rosy cheek blush (`#E99BAE` at low opacity) on every character.
- **Mood:** Calm, affectionate, culturally grounded in modern Indonesian family life, reassuring and joyful without looking childish or clinically sterile.
- **Strictly Avoid:** 3D CGI/Pixar renders, glossy plastic highlights, neon colors, purple-blue AI gradients, generic corporate Memphis/Undraw flat vector blobs, floating AI sparkles, anime hyper-gloss eyes, or photorealism.

---

## 2. Canonical Character Sheets (Consistency Lock)

Every character shares the exact same storybook head-to-body ratio (`1:4.2` to `1:4.5`), friendly simplified oval facial geometry, dot-or-oval dark warm brown eyes (`#3B2F2F`) with tiny soft eye shine, gentle curved brows, and soft warm smiles.

### A. Mama ("Ibu")
- **Identity:** Warm, cheerful young Indonesian expectant mother (mid-20s).
- **Skin Tone:** Warm light-tan Indonesian skin (`#F2C9A5`) with soft warm peach cheek blush (`#E99BAE`).
- **Hijab & Headwear:** Neat, softly draped dusty-rose hijab (`#C86D8E`) pinned cleanly under the chin, subtle soft fold lines in deeper rose (`#A44E6E`).
- **Outfit:** Soft warm cream long-sleeve maternity blouse or dress (`#FDF8F4`) layered with a muted blossom-rose cardigan or accent (`#B8527A`). Gentle, natural baby bump visible in half-body or full-body poses.
- **Role Backdrop Tint:** Soft Blossom Rose Tint (`#FAEEF3`).

### B. Papa ("Ayah")
- **Identity:** Warm, attentive, supportive young Indonesian expectant father (late-20s).
- **Skin Tone:** Warm golden-tan Indonesian skin (`#E5B890`) with gentle subtle blush (`#DFA289`).
- **Hair:** Neat short dark espresso-brown hair (`#3B2F2F`) with a soft natural side part.
- **Outfit:** Relaxed slate-teal collared casual button shirt (`#3C637E`) with sleeves neatly rolled to forearms over a warm cream inner tee (`#FDF8F4`), dark warm-stone trousers if full-body (`#4A443F`).
- **Role Backdrop Tint:** Soft Papa Slate Tint (`#E8F1F7`).

### C. Si Kecil ("Bayi")
- **Identity:** Peaceful, adorable newborn/baby mascot representing the growing little one.
- **Skin Tone:** Soft warm peach-tan skin (`#F5D2B5`) with cute rosy cheeks (`#E99BAE`).
- **Hair:** A tiny cute curl/tuft of soft espresso-brown hair (`#3B2F2F`) peeking on top of the forehead.
- **Outfit / Wrap:** Snugly wrapped in a cozy sage-teal soft cotton swaddle (`#6EA7AA` with inner lining `#E4F2F3`) accented with a tiny warm buttercream leaf or button detail (`#E7B85B`).
- **Role Backdrop Tint:** Soft Sage Teal Tint (`#E4F2F3`).

---

## 3. Color Palette Lock (Synchronized with `DESIGN.md`)

| Token Role | Hex | Usage in Illustrations |
| :--- | :--- | :--- |
| Outline Ink | `#3B2F2F` | All character outlines, facial features, prop contours |
| Warm Cream | `#FDF8F4` | Clothing base, paper highlights, cozy room surfaces |
| Blossom Rose (Mama) | `#B8527A` / `#C86D8E` | Mama's hijab, cardigan, warm accents |
| Rose Backdrop | `#FAEEF3` | Mama avatar & card illustration background |
| Papa Slate (Papa) | `#3C637E` / `#557E9B` | Papa's shirt, calm logistics props |
| Slate Backdrop | `#E8F1F7` | Papa avatar & card illustration background |
| Sage Teal (Si Kecil) | `#3A7D82` / `#6EA7AA` | Baby swaddle, botanical leaves, wellness accents |
| Sage Backdrop | `#E4F2F3` | Baby avatar & card illustration background |
| Warm Honey | `#C88A22` / `#F2C97D` | Sunbeams, small warm accents, fruit/journal details |

---

## 4. Composition & Multi-Theme Framing Rules

1. **Aspect Ratios:**
   - **Role Icons / Avatars:** `1:1` square (`512x512` or `1024x1024`), centered head-and-shoulders portrait with ~15% breathing margin around the subject.
   - **Role Spotlight Banners:** `4:3` or `1:1` square compact editorial vignette with soft pastel backdrop filling edge-to-edge (no jagged sticker border, no floating white box).
2. **Dark & Midnight Theme Harmony:**
   - Every illustration uses a solid, soft warm pastel background (never harsh pure `#FFFFFF`) and is rendered inside a rounded frame (`border-radius: 14px` to `18px`) with a subtle `1px solid var(--color-border)` ring in CSS.
   - This ensures illustrations remain calm, legible, and integrated across all four app themes (`light`, `sage`, `dark`, `midnight`).
3. **Zero Embedded Text:**
   - Never render text, letters, numbers, or watermarks inside generated artwork. All labels live in crisp UI typography (`Nunito` / `Inter`).

---

## 5. Reusable Master Prompt Formula

Use this exact base wrapper whenever creating any new Bumil Ceria illustration:

```text
Indonesian storybook flat-cel cartoon illustration, warm hand-drawn medium-weight espresso brown outlines (#3B2F2F), clean 2-tone cel shading with subtle matte paper warmth, gentle rosy cheeks, friendly simplified storybook proportions. [CHARACTER & POSE DESCRIPTION FROM SECTION 2]. Solid soft pastel background in [ROLE BACKDROP HEX], centered composition with comfortable breathing margin, cozy Indonesian Buku KIA aesthetic. Strictly no text, no letters, no watermark, no 3D render, no glossy plastic shading, no neon, no sparkles.
```

### Standard Asset Inventory (`public/illustrations/`)

| File | Subject | Aspect | Usage |
| :--- | :--- | :--- | :--- |
| `role-mama.jpg` | Mama portrait (dusty-rose hijab, gentle smile, hand near heart) | 1:1 (512x512) | Upper-layer Mama role tab icon |
| `role-papa.jpg` | Papa portrait (slate-teal shirt, warm reassuring smile) | 1:1 (512x512) | Upper-layer Papa role tab icon |
| `role-baby.jpg` | Si Kecil portrait (peaceful smiling baby in sage-teal swaddle) | 1:1 (512x512) | Upper-layer Si Kecil role tab icon |
| `hero-mama.jpg` | Mama relaxing with glass of water & baby bump | 1:1 (512x512) | Mama compact homepage spotlight |
| `hero-papa.jpg` | Papa smiling while preparing checklist & maternity bag | 1:1 (512x512) | Papa compact homepage spotlight |
| `hero-baby.jpg` | Cozy smiling baby cradled in warm botanical sage nest | 1:1 (512x512) | Si Kecil compact homepage spotlight |
| `tip-cat-cow.jpg` | Mama in tabletop prenatal Cat-Cow yoga stretch on sage mat | 4:3 (640x480) | Back/pelvic pain visual tip guide |
| `tip-side-sleep.jpg` | Mama sleeping on left side hugging bolster with pillow between knees | 4:3 (640x480) | Heartburn, insomnia, leg cramp & swelling visual tip |
| `tip-deep-breath.jpg` | Mama sitting cross-legged on floor cushion practicing calm 4-7-8 breath | 4:3 (640x480) | Headache, fatigue & calm breathing visual tip |
