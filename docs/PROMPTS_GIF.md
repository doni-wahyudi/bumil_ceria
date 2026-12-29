# Panduan & Prompt Animasi GIF Bumil Ceria

Tidak semua gambar perlu dijadikan GIF. Posisi diam seperti tidur miring (`tip-side-sleep`), mengganjal kaki (`tip-leg-elevate`), atau berjemur jauh lebih nyaman dilihat sebagai gambar diam. GIF paling bermanfaat untuk gerakan berulang atau ritme napas agar Mama langsung paham arah, tempo, dan batasan geraknya.

---

## Status & 17 Gambar Terbaik untuk Dijadikan Video / GIF Loop

- **GIF sudah ada & terpasang:** **17 / 17 ✅ Lengkap**
- **GIF / video belum dibuat:** **0**
- **File video (`.mp4` / `.webm`):** **0** (saat ini aplikasi memakai `.gif` loop via `VisualGuideMedia`)

| Prioritas | Nama File GIF Target | Gambar Sumber (Start Frame) | Status GIF / Video | Manfaat Gerakan Animasi |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `tip-cat-cow.gif` | `tip-cat-cow.jpg` ✅ | ✅ Sudah ada (`1.8M`) | Menunjukkan transisi halus punggung melengkung (Cat) dan netral (Cow) agar tidak salah postur |
| 2 | `yoga-ball-circles.gif` | `yoga-ball-circles.jpeg` ✅ | ✅ Sudah ada (`1.5M`) | Menunjukkan arah putaran panggul memutar di atas Gym Ball secara perlahan |
| 3 | `tip-deep-breath.gif` | `tip-deep-breath.jpg` ✅ | ✅ Sudah ada (`1.6M`) | Menjadi pemandu visual irama tarik napas dan hembuskan napas agar lebih rileks |
| 4 | `yoga-ball-lean.gif` | `yoga-ball-lean.jpeg` ✅ | ✅ Sudah ada (`1.6M`) | Menunjukkan ayunan pinggul lembut kanan-kiri sambil memeluk Gym Ball |
| 5 | `yoga-ball-squat.gif` | `yoga-ball-squat.jpeg` ✅ | ✅ Sudah ada (`1.6M`) | Menunjukkan kedalaman jongkok setengah yang aman di dinding bersama Gym Ball |
| 6 | `yoga-kettleball-squat.gif` | `yoga-kettleball-squat.jpeg` ✅ | ✅ Sudah ada (`1.6M`, v2) | Menunjukkan tempo turun perlahan hingga menyentuh kursi lalu berdiri stabil |
| 7 | `yoga-band-row.gif` | `yoga-band-row.jpeg` ✅ | ✅ Sudah ada (`2.1M`) | Menunjukkan tarikan siku ke belakang dengan tempo terkontrol (tidak menyentak) |
| 8 | `act-morning-walk.gif` | `act-morning-walk.jpeg` ✅ | ✅ Sudah ada (`3.3M`) | Opsional: langkah kaki santai yang ceria untuk pengingat jalan pagi |
| 9 | `yoga-props-malasana.gif` | `yoga-props-malasana.jpeg` ✅ | ✅ Sudah ada (`1.4M`) | Menunjukkan napas tenang dan pembukaan panggul lembut saat duduk Malasana di atas penyangga |
| 10 | `yoga-wall-pushup.gif` | `yoga-wall-pushup.jpeg` ✅ | ✅ Sudah ada (`1.2M`) | Menunjukkan sudut tubuh lurus dan tempo aman menekuk siku ke dinding tanpa membebani perut |
| 11 | `yoga-calf-raises.gif` | `yoga-calf-raises.jpeg` ✅ | ✅ Sudah ada (`1.3M`) | Menunjukkan gerakan naik-turun tumit perlahan untuk memompa betis dan meredakan kaki bengkak |
| 12 | `yoga-ball-eight.gif` | `yoga-ball-eight.jpeg` ✅ | ✅ Sudah ada (`1.4M`) | Menunjukkan pola ayunan pinggul angka 8 (Figure-8) lembut dengan pegangan kursi |
| 13 | `yoga-props-chair.gif` | `yoga-props-chair.jpeg` ✅ | ✅ Sudah ada (`1.1M`) | Menunjukkan peregangan samping tubuh di kursi (condong lembut membuka rusuk lalu kembali tegak) |
| 14 | `yoga-bird-dog.gif` | `yoga-bird-dog.jpeg` ✅ | ✅ Sudah ada (`1.0M`) | Menunjukkan gerak perlahan meluruskan tangan & kaki berlawanan sambil menjaga pinggul tetap rata |
| 15 | `yoga-props-figure4.gif` | `yoga-props-figure4.jpeg` ✅ | ✅ Sudah ada (`1.5M`) | Menunjukkan peregangan lembut pinggul luar / piriformis di kursi tanpa menekan perut |
| 16 | `yoga-props-neck-shoulder.gif` | `yoga-props-neck-shoulder.jpeg` ✅ | ✅ Sudah ada (`1.2M`) | Menunjukkan tempo pelan memiringkan kepala & merilekskan bahu untuk peregangan leher aman |
| 17 | `act-swimming.gif` | `act-swimming.jpeg` ✅ | ✅ Sudah ada (`1.2M`) | Opsional: langkah santai berjalan di air dangkal dengan riak air menenangkan |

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

### 1. `tip-cat-cow.gif` (Cat-Cow Peregangan Punggung) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/tip-cat-cow.jpg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays in tabletop pose on the sage yoga mat. For the first half of the loop, she slowly lifts her chin slightly and lets her upper back relax into a gentle neutral cow stretch (mild gentle sway, never over-arching lower back). In the second half, she smoothly rounds her spine upward toward the ceiling like a calm cat stretch while lowering her head slightly toward her belly, then returns cleanly to the starting tabletop position. Slow, soothing breathing rhythm.
```

### 2. `yoga-ball-circles.gif` (Putaran Panggul di Gym Ball) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-ball-circles.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated steadily on the sage-teal birthing gym ball with both feet planted firmly flat on the mat and hands resting gently on her waist. Her hips glide in one slow, smooth, continuous horizontal clockwise circle, gently rolling the gym ball slightly beneath her while her head and shoulders stay calm and balanced, returning seamlessly to the center starting pose.
```

### 3. `tip-deep-breath.gif` (Latihan Napas Tenang 4-7-8) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/tip-deep-breath.jpg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays sitting cross-legged peacefully with eyes closed and hands resting softly on her chest and baby bump. Her shoulders and chest slowly rise slightly during a calm deep inhale, pause briefly for relaxation, then lower gently back down on a long soft exhale. Very subtle calming leaf sway on the small potted plant beside her, returning cleanly to the start frame.
```

### 4. `yoga-ball-lean.gif` (Forward Lean + Ayunan Pinggul) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-ball-lean.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays kneeling comfortably on the yoga mat, chest and arms resting softly over the sage-teal gym ball. Her hips gently sway slowly from side to side in a soothing rhythmic rocking motion while hugging the ball calmly, returning smoothly to the center starting pose.
```

### 5. `yoga-ball-squat.gif` (Wall-Supported Half Squat dengan Gym Ball) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-ball-squat.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: With the sage-teal gym ball held steadily between Mama's back and the wall, she bends her knees slowly and smoothly to slide partway down into a comfortable supported half-squat as the ball rolls gently up her upper back, pauses calmly for half a second, then pushes smoothly back up to the starting standing posture. Knees stay aligned safely over her ankles.
```

### 6. `yoga-kettleball-squat.gif` (Chair-Box Goblet Squat Ringan) — `✅ GIF sudah ada (v2)`
- **Gambar Referensi:** `public/illustrations/yoga-kettleball-squat.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stands calmly in front of the wooden chair holding the small sage-teal kettlebell close to her chest with both hands. She bends her knees and pushes her hips gently backward in a slow controlled half-squat until barely tapping the front edge of the chair seat, pauses briefly, then rises smoothly back up to the upright starting stance. Back remains straight and steady throughout.
```

### 7. `yoga-band-row.gif` (Seated Resistance Band Row) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-band-row.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Seated upright on the mat with the sage-teal resistance band looped around her feet, Mama smoothly pulls both elbows straight back past her ribs while gently squeezing her shoulder blades and maintaining upright calm posture, holds softly for half a second, then returns her hands slowly forward to the starting tensioned position without jerking.
```

### 8. `act-morning-walk.gif` (Jalan Pagi Santai) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/act-morning-walk.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama takes calm, comfortable, natural walking steps in place at a gentle morning stroll pace, alternating feet smoothly with one arm swinging softly while her other hand rests gently near her baby bump. Hijab fabric settles lightly with each calm step, seamless walking cycle returning to the exact first stride.
```

### 9. `yoga-props-malasana.gif` (Supported Deep Squat / Malasana Penyangga) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-props-malasana.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated steadily in supported prenatal Malasana on the two stacked cream cushions with both feet flat on the sage yoga mat and palms together at her heart. On a slow calming inhale, her chest gently lifts and lengthens upward while her elbows softly press outward against her inner knees by a subtle natural degree to open the hips. On a long soothing exhale, her shoulders soften and relax down slightly while her posture remains upright and grounded, returning seamlessly to the exact starting frame.
```

### 10. `yoga-wall-pushup.gif` (Wall Push-Up Aman Inti Perut) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-wall-pushup.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stands barefoot on the sage yoga mat facing the warm cream wall with both palms planted firmly flat at chest height and body held in a safe straight diagonal line. On a slow controlled inhale, she bends both elbows smoothly to bring her chest gently closer toward the wall while keeping her heels grounded, back straight, and baby bump comfortably clear of the wall. She pauses briefly for half a second, then on a calm exhale smoothly extends her arms to push back to the exact starting upright diagonal stance. No lower-back sagging, no sudden jerks.
```

### 11. `yoga-calf-raises.gif` (Supported Calf Raises & Pompa Pergelangan Kaki) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-calf-raises.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stands tall and balanced barefoot on the sage yoga mat with both hands resting lightly on top of the sturdy wooden chair backrest. Starting from her heels gently lifted on the balls of her feet, she slowly and smoothly lowers both heels down flat onto the mat in a controlled ankle-pumping motion, pauses softly for half a second with feet flat, then smoothly rises back up onto the balls of her feet to lift both heels to the exact starting raised height. Upper body glides gently straight up and down while the wooden chair stays completely stationary.
```

### 12. `yoga-ball-eight.gif` (Ayunan Pinggul Angka 8 / Figure-8 di Gym Ball) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-ball-eight.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama remains seated steadily on the matte sage-teal birthing gym ball on the sage yoga mat, both feet planted wide and flat on the mat, right hand resting lightly on the stationary wooden chair backrest for gentle balance and left hand resting softly on her belly/hip. Her hips glide slowly and smoothly in a continuous horizontal figure-8 (infinity) pattern—shifting smoothly forward-left, sweeping gently across to back-right, curving forward-right, and returning seamlessly to the starting center pose while the gym ball rolls slightly beneath her and her shoulders and head stay calm and steady. No bouncing.
```

### 13. `yoga-props-chair.gif` (Peregangan Punggung & Samping di Kursi) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-props-chair.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated steadily on the stationary wooden dining chair with both bare feet planted flat on the floor and her right hand resting steadily on the wooden seat. Starting from her left arm gracefully curved overhead in a gentle right-side stretch, she smoothly deepens the soft side-rib stretch by a tiny comfortable degree on a slow exhale, pauses briefly, then smoothly eases back slightly toward upright posture on a calm inhale before gliding softly back into the exact starting side-stretch curve. Wooden chair stays completely stationary, zero jerky movement.
```

### 14. `yoga-bird-dog.gif` (Bird-Dog Modifikasi / Stabilitas Punggung) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-bird-dog.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays balanced on the sage yoga mat with her grounded palm and grounded knee firmly planted and her spine straight and level. Starting from her extended left arm and extended right leg held parallel to the mat, she slowly and smoothly lowers her extended hand and extended knee down to rest gently on the mat into a neutral tabletop pose, pauses calmly for half a second, then smoothly extends that exact same arm forward to shoulder height and opposite leg backward to hip height, returning seamlessly to the exact starting Bird-Dog pose. Back remains steady and neutral without sagging.
```

### 15. `yoga-props-figure4.gif` (Seated Figure-4 / Pigeon Stretch di Kursi) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-props-figure4.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated upright on the stationary wooden dining chair with her left foot flat on the sage yoga mat and her right ankle resting comfortably across her left thigh in Figure-4 pose, hands resting lightly on her shin and ankle. On a slow calming inhale, her spine lengthens softly upward while her right knee relaxes gently downward a tiny comfortable degree to open the outer hip. On a smooth exhale, she leans her straight upper torso forward just a tiny gentle inch (keeping generous open space for her baby bump without rounding her back), pauses calmly, then returns smoothly upright to the exact starting posture.
```

### 16. `yoga-props-neck-shoulder.gif` (Peregangan Leher, Bahu & Dada di Kursi) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/yoga-props-neck-shoulder.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama stays seated peacefully upright on the stationary wooden dining chair with eyes gently closed and feet flat on the sage yoga mat. With her left hand resting very lightly on top of her head and her right arm hanging relaxed beside the chair seat, her head tilts softly a tiny comfortable degree deeper toward her left shoulder while her right shoulder gently drops and relaxes downward on a slow soothing exhale. She pauses peacefully, then gently eases her head slightly back toward center on a calm inhale and settles smoothly back to the exact starting tilt. Very slow, gentle, calming neck stretch.
```

### 17. `act-swimming.gif` (Berenang & Jalan di Air — Opsional) — `✅ GIF sudah ada`
- **Gambar Referensi:** `public/illustrations/act-swimming.jpeg` (`✅`)
```text
[TEMPEL ANIMATION LOCK DI SINI]
Motion: Mama walks calmly and smoothly forward in place through waist-deep clear turquoise-sage swimming pool water at a relaxed low-impact prenatal pace, alternating gentle underwater steps while one hand rests softly on her baby bump and her other hand glides lightly across the water surface. Soft concentric water ripples expand and shimmer gently around her waist and fingertips while the pastel pool edge stays completely still, looping seamlessly back to the exact starting stride.
```

---

## Tips Alternatif Jika Hanya Punya Generator Gambar (Sprite Sheet 4 Frame)

Jika aplikasi yang dipakai hanya bisa membuat gambar diam (belum ada Image-to-Video), Anda bisa meminta **4-panel horizontal keyframe sheet** lalu menyusunnya menjadi GIF dengan Ezgif (`Split` -> `GIF Maker`):

```text
2x2 four-panel sequential animation sprite grid matching the attached reference image of Mama, identical scale and fixed camera in every panel: Panel 1 (top-left) starting pose, Panel 2 (top-right) mid-movement transition, Panel 3 (bottom-left) peak stretch pose, Panel 4 (bottom-right) returning softly toward starting pose. Indonesian storybook flat-cel cartoon, espresso outlines (#3B2F2F), solid uniform pastel background, strictly no text, no panel numbers, no borders between frames.
```
