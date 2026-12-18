# Panduan & Prompt Animasi GIF Bumil Ceria

Tidak semua gambar perlu dijadikan GIF. Posisi diam seperti tidur miring (`tip-side-sleep`), mengganjal kaki (`tip-leg-elevate`), atau berjemur jauh lebih nyaman dilihat sebagai gambar diam. GIF paling bermanfaat untuk gerakan berulang atau ritme napas agar Mama langsung paham arah, tempo, dan batasan geraknya.

---

## 8 Gambar Terbaik untuk Dijadikan GIF Loop

| Prioritas | Nama File GIF Target | Gambar Sumber (Start Frame) | Manfaat Gerakan Animasi |
| :---: | :--- | :--- | :--- |
| 1 | `tip-cat-cow.gif` | `tip-cat-cow.jpg` | Menunjukkan transisi halus punggung melengkung (Cat) dan netral (Cow) agar tidak salah postur |
| 2 | `yoga-ball-circles.gif` | `yoga-ball-circles.jpg` | Menunjukkan arah putaran panggul memutar / angka 8 di atas Gym Ball secara perlahan |
| 3 | `tip-deep-breath.gif` | `tip-deep-breath.jpg` | Menjadi pemandu visual irama tarik napas dan hembuskan napas agar lebih rileks |
| 4 | `yoga-ball-lean.gif` | `yoga-ball-lean.jpg` | Menunjukkan ayunan pinggul lembut kanan-kiri sambil memeluk Gym Ball |
| 5 | `yoga-ball-squat.gif` | `yoga-ball-squat.jpg` | Menunjukkan kedalaman jongkok setengah yang aman di dinding bersama Gym Ball |
| 6 | `yoga-kettlebell-squat.gif` | `yoga-kettlebell-squat.jpg` | Menunjukkan tempo turun perlahan hingga menyentuh kursi lalu berdiri stabil |
| 7 | `yoga-band-row.gif` | `yoga-band-row.jpg` | Menunjukkan tarikan siku ke belakang dengan tempo terkontrol (tidak menyentak) |
| 8 | `act-morning-walk.gif` | `act-morning-walk.jpg` | Opsional: langkah kaki santai yang ceria untuk pengingat jalan pagi |

---

## Cara Membuat GIF Agar 100% Konsisten & Tidak Berubah Wajah

1. **Metode Terbaik (Image-to-Video -> Export GIF):**
   - Generate dulu gambar diam `.jpg` dari `docs/PROMPTS_ILUSTRASI.md` (atau pakai `tip-cat-cow.jpg` dan `tip-deep-breath.jpg` yang sudah ada).
   - Masukkan gambar `.jpg` tersebut sebagai **First Frame / Start Image** (dan isi juga sebagai **Last Frame / End Image** bila aplikasi seperti Kling/Luma/Runway/Veo mendukungnya agar loop-nya mulus!).
   - Gunakan rasio `4:3`, durasi pendek `3 - 4 detik`, lalu ekspor ke `.gif` atau `.webp` animasi dengan resolusi `480x360` atau `640x480` dan kecepatan `12-15 fps` agar ukuran file tetap ringan (< 1.5 MB).
2. **Tempelkan Blok `ANIMATION LOCK` di Awal Setiap Prompt Animasi.**

---

## Blok `ANIMATION LOCK` (Tempel di Setiap Prompt Video / GIF)

```text
2D Indonesian storybook flat-cel cartoon animation based strictly on the input reference image. Keep exact character face, dusty-rose hijab, warm cream and dusty-rose outfit, warm espresso brown outlines (#3B2F2F), flat 2-tone cel shading, and solid pastel background 100% unchanged and locked. Static camera, zero camera zoom, zero camera pan, smooth gentle slow-motion prenatal pace, seamless loop returning cleanly to the exact starting pose. Strictly no extra limbs, no warping outlines, no text, no sparkles, no 3D transition.
```

---

## Prompt Animasi per Gerakan (Siap Pakai untuk Image-to-Video)

### 1. `tip-cat-cow.gif` (Cat-Cow Peregangan Punggung)
- **Gambar Referensi:** `public/illustrations/tip-cat-cow.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays in tabletop pose on the sage yoga mat. For the first half of the loop, she slowly lifts her chin slightly and lets her upper back relax into a gentle neutral cow stretch (mild gentle sway, never over-arching lower back). In the second half, she smoothly rounds her spine upward toward the ceiling like a calm cat stretch while lowering her head slightly toward her belly, then returns cleanly to the starting tabletop position. Slow, soothing breathing rhythm.
```

### 2. `yoga-ball-circles.gif` (Putaran Panggul di Gym Ball)
- **Gambar Referensi:** `public/illustrations/yoga-ball-circles.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated steadily on the sage-teal birthing gym ball with both feet planted firmly flat on the mat and hands resting gently on her waist. Her hips glide in one slow, smooth, continuous horizontal clockwise circle, gently rolling the gym ball slightly beneath her while her head and shoulders stay calm and balanced, returning seamlessly to the center starting pose.
```

### 3. `tip-deep-breath.gif` (Latihan Napas Tenang 4-7-8)
- **Gambar Referensi:** `public/illustrations/tip-deep-breath.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays sitting cross-legged peacefully with eyes closed and hands resting softly on her chest and baby bump. Her shoulders and chest slowly rise slightly during a calm deep inhale, pause briefly for relaxation, then lower gently back down on a long soft exhale. Very subtle calming leaf sway on the small potted plant beside her, returning cleanly to the start frame.
```

### 4. `yoga-ball-lean.gif` (Forward Lean + Ayunan Pinggul)
- **Gambar Referensi:** `public/illustrations/yoga-ball-lean.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays kneeling comfortably on the yoga mat, chest and arms resting softly over the sage-teal gym ball. Her hips gently sway slowly from side to side in a soothing rhythmic rocking motion while hugging the ball calmly, returning smoothly to the center starting pose.
```

### 5. `yoga-ball-squat.gif` (Wall-Supported Half Squat dengan Gym Ball)
- **Gambar Referensi:** `public/illustrations/yoga-ball-squat.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: With the sage-teal gym ball held steadily between Mama's back and the wall, she bends her knees slowly and smoothly to slide partway down into a comfortable supported half-squat as the ball rolls gently up her upper back, pauses calmly for half a second, then pushes smoothly back up to the starting standing posture. Knees stay aligned safely over her ankles.
```

### 6. `yoga-kettlebell-squat.gif` (Chair-Box Goblet Squat Ringan)
- **Gambar Referensi:** `public/illustrations/yoga-kettlebell-squat.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stands calmly in front of the wooden chair holding the small sage-teal kettlebell close to her chest with both hands. She bends her knees and pushes her hips gently backward in a slow controlled half-squat until barely tapping the front edge of the chair seat, pauses briefly, then rises smoothly back up to the upright starting stance. Back remains straight and steady throughout.
```

### 7. `yoga-band-row.gif` (Seated Resistance Band Row)
- **Gambar Referensi:** `public/illustrations/yoga-band-row.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Seated upright on the mat with the sage-teal resistance band looped around her feet, Mama smoothly pulls both elbows straight back past her ribs while gently squeezing her shoulder blades and maintaining upright calm posture, holds softly for half a second, then returns her hands slowly forward to the starting tensioned position without jerking.
```

### 8. `act-morning-walk.gif` (Jalan Pagi Santai)
- **Gambar Referensi:** `public/illustrations/act-morning-walk.jpg`
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama takes calm, comfortable, natural walking steps in place at a gentle morning stroll pace, alternating feet smoothly with one arm swinging softly while her other hand rests gently near her baby bump. Hijab fabric settles lightly with each calm step, seamless walking cycle returning to the exact first stride.
```

---

## Tips Alternatif Jika Hanya Punya Generator Gambar (Sprite Sheet 4 Frame)

Jika aplikasi yang dipakai hanya bisa membuat gambar diam (belum ada Image-to-Video), Anda bisa meminta **4-panel horizontal keyframe sheet** lalu menyusunnya menjadi GIF dengan Ezgif (`Split` -> `GIF Maker`):

```text
2x2 four-panel sequential animation sprite grid matching the attached reference image of Mama, identical scale and fixed camera in every panel: Panel 1 (top-left) starting pose, Panel 2 (top-right) mid-movement transition, Panel 3 (bottom-left) peak stretch pose, Panel 4 (bottom-right) returning softly toward starting pose. Indonesian storybook flat-cel cartoon, espresso outlines (#3B2F2F), solid uniform pastel background, strictly no text, no panel numbers, no borders between frames.
```
