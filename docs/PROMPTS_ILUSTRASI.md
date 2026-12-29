# Prompt Pack Ilustrasi Bumil Ceria (Agar 100% Konsisten di Aplikasi Lain)

Gunakan file referensi dan formula prompt di bawah ini saat membuat ilustrasi baru di Gemini (Nano Banana), ChatGPT Images, Ideogram, atau aplikasi AI image generator lainnya.

---

## Cara Wajib Agar Gaya & Wajah 100% Konsisten

1. **Selalu lampirkan gambar referensi** dari folder `public/illustrations/`:
   - Untuk adegan **Mama sendiri**: lampirkan `hero-mama.jpg` (referensi wajah/hijab) dan `tip-cat-cow.jpg` (referensi proporsi tubuh penuh & pakaian olahraga/rumah).
   - Untuk adegan **Mama + Papa berdua**: lampirkan `hero-mama.jpg` dan `hero-papa.jpg` sekaligus.
   - Untuk adegan **Si Kecil**: lampirkan `hero-baby.jpg`.
2. **Pilih rasio `4:3` (horizontal)** untuk semua kartu Tips Keluhan, Aktivitas Harian, dan Yoga Prenatal.
3. **Tempelkan blok `MASTER STYLE LOCK` di bagian awal setiap prompt**, baru ikuti dengan kalimat adegan spesifik.

---

## Blok `MASTER STYLE LOCK` (Wajib Ada di Setiap Prompt)

```text
Indonesian storybook flat-cel cartoon illustration matching the attached reference image style, character design, and color palette. Crisp uniform medium-weight warm espresso brown outlines (#3B2F2F), clean 2-tone cel shading with subtle matte paper warmth, simplified rounded storybook facial features, dark warm-brown oval eyes with tiny shine, soft rosy cheek blush (#E99BAE). Mama character: cheerful young Indonesian expectant mother (mid-20s), warm light-tan skin (#F2C9A5), neat dusty-rose hijab (#C86D8E), comfortable warm cream long-sleeve top (#FDF8F4), muted dusty-rose cardigan or lounge pants (#B8527A), natural rounded baby bump. 4:3 horizontal composition, clean uncluttered background with 15% breathing margin. Strictly NO text, NO letters, NO numbers, NO arrows, NO labels, NO watermarks, NO 3D CGI, NO glossy plastic shading, NO neon, NO sparkles.
```

*(Jika ada karakter **Papa**, tambahkan kalimat ini setelah deskripsi Mama:)*
```text
Papa character: warm supportive Indonesian expectant father (late-20s), warm golden-tan skin (#E5B890), neat short side-parted dark espresso-brown hair (#3B2F2F), relaxed slate-teal casual shirt (#3C637E) over warm cream inner tee (#FDF8F4).
```

---

## A. Prompt Tips Keluhan & Nutrisi (`4:3`)

### 1. Simpan sebagai `public/illustrations/tip-leg-elevate.jpg`
> Kegunaan: Tips kaki bengkak, kram betis, & calf elevation

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side-view full-body demonstration of Mama relaxing semi-reclined on a cozy warm-cream sofa with a supportive pillow behind her back, resting both feet elevated comfortably above heart level on two stacked soft sage cushions (#DCECE6) to relieve swollen feet, smiling calmly. Solid soft warm cream-slate pastel backdrop (#F0F4F8), clean uncluttered composition.
```

### 2. Simpan sebagai `public/illustrations/tip-small-meal.jpg`
> Kegunaan: Tips mual muntah (morning sickness) & maag

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Cozy upper-body illustration of Mama seated happily at a tidy warm-wood dining table enjoying a gentle small snack to ease nausea: holding a small ceramic mug of warm ginger tea with tiny gentle steam curl, beside a small saucer with 3 plain crackers and a small bowl of sliced ripe banana. Solid soft warm honey-cream pastel backdrop (#FBF5EA), clean uncluttered composition.
```

---

## B. Prompt Aktivitas Harian Bumil (`4:3`)

### 3. Simpan sebagai `public/illustrations/act-morning-walk.jpg`
> Kegunaan: Jalan Pagi Santai

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Full-body side-three-quarter view of Mama walking cheerfully at a gentle pace along a clean garden park footpath during calm morning light, wearing comfortable warm cream maternity tunic (#FDF8F4), dusty-rose hijab (#C86D8E), muted dusty-rose pants (#B8527A), and supportive white-sage flat walking sneakers, one hand gently resting near her baby bump, soft green bushes and warm morning sky (#EEF5F2) in simplified storybook style.
```

### 4. Simpan sebagai `public/illustrations/act-morning-sun.jpg`
> Kegunaan: Berjemur Pagi Lembut (07.00-09.00)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Cozy full-body illustration of Mama sitting peacefully on a clean wooden garden bench at morning time, basking gently in soft warm golden morning sunlight (#FDF3DF), eyes softly relaxed with a happy smile, holding a warm ceramic cup of water with potted green plants nearby. Solid soft buttercream-rose pastel backdrop (#FAF4E8), clean uncluttered composition.
```

### 5. Simpan sebagai `public/illustrations/act-swimming.jpg`
> Kegunaan: Berenang & Jalan di Air (Low-Impact)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Full-body waist-deep illustration of Mama smiling happily while walking gently in clear calm turquoise-sage shallow swimming pool water (#D7EEF0), wearing a modest long-sleeve sage-teal swim tunic (#3A7D82) and matching dusty-rose swim hijab (#C86D8E), soft gentle water ripples around her waist, light pastel pool tile edge behind her. Clean uncluttered composition, soft sage-aqua backdrop (#E4F2F3).
```

### 6. Simpan sebagai `public/illustrations/act-kegel.jpg`
> Kegunaan: Senam Kegel (Otot Dasar Panggul)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Full-body three-quarter view of Mama sitting upright with healthy aligned posture on a soft round cream floor cushion placed on a sage-green yoga mat (#DCECE6), hands resting peacefully on her thighs, calm focused smile while gently engaging pelvic floor muscles. Solid soft warm cream-rose pastel backdrop (#FAF3EE), clean uncluttered composition.
```

### 7. Simpan sebagai `public/illustrations/act-bonding.jpg`
> Kegunaan: Stimulasi Suara & Bonding dengan Si Kecil (bersama Papa)

```text
[TEMPEL MASTER STYLE LOCK DI SINI + DESKRIPSI PAPA]
Scene: Heartwarming cozy illustration of Mama and Papa sitting side-by-side on a warm cream living room sofa. Mama smiles affectionately cradling her rounded baby bump while Papa leans gently close, speaking softly toward her baby bump with a warm smile and one hand resting affectionately beside Mama's hand. Solid soft warm blossom-cream pastel backdrop (#FAF3EE), clean uncluttered composition.
```

---

## C. Prompt Yoga Prenatal & Variasi Alat (`4:3`)

### 8. Simpan sebagai `public/illustrations/yoga-butterfly.jpg`
> Kegunaan: Yoga Matras Saja - Duduk Kupu-Kupu (Baddha Konasana)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Front three-quarter full-body demonstration of Mama sitting tall on a soft sage-green yoga mat (#DCECE6) in prenatal Butterfly Pose (Baddha Konasana): soles of her bare feet pressed gently together in front, knees relaxed comfortably open to both sides, hands resting softly on her ankles, serene calm smile. Solid soft warm cream-rose pastel backdrop (#FAF3EE), clean uncluttered composition.
```

### 9. Simpan sebagai `public/illustrations/yoga-wide-child.jpg`
> Kegunaan: Yoga Matras Saja - Child Pose Modifikasi Ruang Perut

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side-view full-body demonstration of Mama doing Wide-Knee Child Pose (Balasana modified for pregnancy) on a sage-green yoga mat (#DCECE6): kneeling with knees comfortably wide apart to give generous space for her baby bump, hips resting back toward her heels, arms stretched smoothly forward with forehead resting softly on stacked hands or a folded towel. Solid soft sage-cream pastel backdrop (#EEF5F2), clean uncluttered composition.
```

### 10. Simpan sebagai `public/illustrations/yoga-ball-circles.jpg`
> Kegunaan: Yoga Gym Ball - Pelvic Circles & Figure-8 Hip Sway

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Three-quarter front full-body demonstration of Mama sitting stably in the center of a large matte sage-teal birthing gym ball (#6EA7AA) placed on a yoga mat, feet planted flat slightly wider than shoulder width on the floor, hands resting gently on her waist/hips as she makes slow pelvic circles with a calm encouraging smile. Solid soft slate-cream pastel backdrop (#EDF3F7), clean uncluttered composition.
```

### 11. Simpan sebagai `public/illustrations/yoga-ball-squat.jpg`
> Kegunaan: Yoga Gym Ball - Wall-Supported Squat

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side three-quarter full-body demonstration of Mama doing a supported gentle half-squat against a smooth cream wall with a matte sage-teal birthing gym ball (#6EA7AA) held securely between her lower back and the wall, feet stepped slightly forward flat on the mat, hands resting on her thighs or hips for balance, calm smiling expression. Solid soft warm cream-slate pastel backdrop (#F0F4F8), clean uncluttered composition.
```

### 12. Simpan sebagai `public/illustrations/yoga-ball-lean.jpg`
> Kegunaan: Yoga Gym Ball - Forward Lean Memeluk Ball

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side-view full-body demonstration of Mama kneeling comfortably on a soft yoga mat (#DCECE6) in front of a large matte sage-teal birthing gym ball (#6EA7AA), leaning her upper chest and arms gently forward to hug and rest comfortably over the ball with a relaxed peaceful smile, giving full space for her baby bump. Solid soft sage-cream pastel backdrop (#EEF5F2), clean uncluttered composition.
```

### 13. Simpan sebagai `public/illustrations/yoga-props-reclined.jpeg`
> Kegunaan: Yoga Bantal & Kursi - Supta Baddha Konasana Sandar 45 Derajat

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Slightly elevated three-quarter front-side full-body demonstration of Mama doing prenatal Supta Baddha Konasana (Reclined Bound Angle / Reclined Butterfly Pose) on a flat sage-green yoga mat (#DCECE6): her upper back and torso recline at a comfortable 45-degree angle against a sturdy sloped cream yoga bolster solidly propped up from underneath by two stacked sage-teal yoga blocks (#6EA7AA) sitting flat on the mat, with a soft cream cushion supporting her head. Her legs are clearly in Butterfly (Baddha Konasana) position: soles of both bare feet pressed together, knees opened wide outward in a relaxed diamond shape, with a soft warm-cream pillow tucked snugly under each outer knee/thigh. Chest open and relaxed, arms resting comfortably open palms-up on the mat, serene closed-eye smile. Solid soft warm rose-cream pastel backdrop (#FAF3EE), clean uncluttered composition.
```

### 14. Simpan sebagai `public/illustrations/yoga-props-chair.jpg`
> Kegunaan: Yoga Bantal & Kursi - Peregangan Samping di Kursi

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Front three-quarter full-body demonstration of Mama sitting upright on the front half of a sturdy wooden dining chair (no wheels), both feet planted flat on the floor, reaching her right arm gracefully overhead while gently curving to the left side to stretch her ribs, left hand resting steadily on the chair seat, calm refreshed smile. Solid soft warm cream-sage pastel backdrop (#EEF5F2), clean uncluttered composition.
```

### 15. Simpan sebagai `public/illustrations/yoga-kettlebell-squat.jpg`
> Kegunaan: Yoga Beban Ringan - Chair-Box Goblet Squat dengan Kettlebell 2-4 kg

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Three-quarter front full-body demonstration of Mama performing a controlled safe prenatal goblet squat in front of a sturdy wooden chair: feet slightly wider than shoulders planted firmly on a mat, holding a small compact matte sage-teal kettlebell (#3A7D82) securely with both hands close to her chest, back straight and chest lifted, gentle confident smile. Solid soft warm cream-slate pastel backdrop (#F0F4F8), clean uncluttered composition.
```

### 16. Simpan sebagai `public/illustrations/yoga-band-row.jpg`
> Kegunaan: Yoga Beban Ringan - Seated Resistance Band Row

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side-three-quarter full-body demonstration of Mama sitting upright on a sage yoga mat (#DCECE6) with legs slightly bent in front of her, looping a flat matte sage-teal elastic resistance band (#3A7D82) securely around her feet and pulling both ends gently back with elbows close to her ribs to strengthen her upper back posture, calm relaxed smile. Solid soft warm honey-cream pastel backdrop (#FBF5EA), clean uncluttered composition.
```

### 17. Simpan sebagai `public/illustrations/yoga-props-malasana.jpeg`
> Kegunaan: Yoga Bantal & Kursi - Supported Deep Squat (Malasana Penyangga)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Front three-quarter full-body demonstration of Mama doing a safe prenatal Supported Deep Squat (Malasana) on a soft sage-green yoga mat (#DCECE6): sitting comfortably supported on two stacked thick warm-cream cushions (#F5E6D3) directly beneath her hips, feet wider than shoulder width angled slightly outward (~45 degrees) planted flat on the mat, knees open wide giving generous space for her baby bump, palms pressed gently together in prayer position at her chest with elbows resting softly against the inside of her knees, serene calm smile. Solid soft warm rose-cream pastel backdrop (#FAF3EE), clean uncluttered composition.
```

### 18. Simpan sebagai `public/illustrations/yoga-wall-pushup.jpeg`
> Kegunaan: Yoga Beban Ringan - Wall Push-Up Aman Inti Perut

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side three-quarter full-body demonstration of Mama performing a safe prenatal Wall Push-Up facing a smooth warm-cream wall on the left side of the frame: standing barefoot on a soft sage-green yoga mat (#DCECE6) about one arm's length back from the wall, body aligned in a gentle straight diagonal line with core gently engaged, both palms placed flat against the wall at chest height with elbows softly bent as she leans smoothly partway toward the wall, rounded baby bump comfortably clear of the wall, calm encouraging smile. Solid soft warm cream-slate pastel backdrop (#F0F4F8), clean uncluttered composition.
```

### 19. Simpan sebagai `public/illustrations/yoga-calf-raises.jpeg`
> Kegunaan: Yoga Beban Ringan - Supported Calf Raises & Pompa Pergelangan Kaki

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side three-quarter full-body demonstration of Mama performing prenatal Supported Calf Raises standing upright barefoot on a soft sage-green yoga mat (#DCECE6), facing the wooden backrest of a sturdy wooden dining chair (no wheels) placed in front of her on the left side of the mat: both hands resting lightly on top of the chair backrest for steady balance, both heels lifted smoothly upward off the mat as she balances gently on the balls of her feet to pump her ankles and calves, upright relaxed posture, warm cheerful smile. Solid soft warm honey-cream pastel backdrop (#FBF5EA), clean uncluttered composition.
```

### 20. Simpan sebagai `public/illustrations/yoga-ball-eight.jpeg`
> Kegunaan: Yoga Gym Ball - Ayunan Pinggul Angka 8 (Figure-8) dengan Kursi Penyangga

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Front three-quarter full-body demonstration of Mama sitting stably on a large matte sage-teal birthing gym ball (#6EA7AA) placed on a soft sage-green yoga mat (#DCECE6), feet planted wide and flat on the mat, with a sturdy wooden dining chair positioned just in front-left of her so one hand rests lightly on top of the chair backrest for steady support while her other hand rests gently on her hip/belly as she shifts her hips smoothly in a gentle figure-8 hip sway, relaxed calm smile. Solid soft slate-cream pastel backdrop (#EDF3F7), clean uncluttered composition.
```

### 21. Simpan sebagai `public/illustrations/yoga-side-savasana.jpeg`
> Kegunaan: Yoga Matras Saja - Relaksasi Akhir Miring Kiri (Side-Lying Savasana)

```text
[TEMPEL MASTER STYLE LOCK DI SINI]
Scene: Side-view full-body demonstration of Mama doing prenatal Side-Lying Savasana restorative yoga pose on a thin flat sage-green yoga mat (#DCECE6) on the floor (not a bed mattress): lying peacefully on her left side (head right, feet left, facing viewer), head resting on a neatly folded warm-cream yoga blanket and pillow, knees softly bent with a plush warm-cream pillow tucked snugly between her knees and calves so hips stay aligned, left arm relaxed forward on the mat and right hand resting gently on her baby bump, eyes closed with a calm serene smile. Solid soft sage-cream pastel backdrop (#EEF5F2), clean uncluttered composition.
```
