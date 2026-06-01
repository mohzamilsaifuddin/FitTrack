# 🏋️ FitTrack — Gym Progress Monitoring App

<div align="center">

![FitTrack](https://img.shields.io/badge/FitTrack-Gym%20Tracker-6c63ff?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0yMC41NyA4LjE4bC0xLjI4LTEuMjhjLS4yNC0uMjQtLjU4LS4zNS0uOTItLjI4bC0xLjczLjM0TDE1LjQgNS4yOGMtLjMtLjUtLjkxLS43MS0xLjQ1LS40OWwtMi4xNy45TDkuNiA0LjZjLS40NC0uMzUtMS4wNy0uMy0xLjQ2LjExTDYuNzMgNi4xMkw0LjkgNi40Yy0uNTMuMS0uOTIuNTYtLjkyIDEuMXYyLjg2bC0xLjE1IDEuMTVjLS4zOS40LS4zOSAxLjAyIDAgMS40MWwxLjE1IDEuMTV2Mi44NmMwIC41NC4zOS45OS45MiAxLjFsMS44My4zIDEuNDEgMS40MWMuMzkuNC4xLjQ2IDEuNDYuMTFsLjY1LS41MSAxLjQ2LjI5YS41LjUgMCAwIDAgLjQ2LS4xNGwxLjQ3LTEuNDcuNzcuMzFjLjU0LjIyIDEuMTUgMCAxLjQ1LS40OWwxLjI0LTIuMTYgMS43My4zNGMuMzQuMDYuNjgtLjA1LjkyLS4yOGwxLjI4LTEuMjhjLjI5LS4yOS4zNS0uNzMuMTUtMS4wOWwtMS42NC0yLjk1IDEuNjQtMi45NWMuMi0uMzYuMTQtLjgtLjE1LTEuMDl6Ii8+PC9zdmc+)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

**Aplikasi monitoring progres gym yang modern, lengkap, dan bisa dijalankan tanpa internet.**

[🚀 Cara Menjalankan](#-cara-menjalankan) · [✨ Fitur](#-fitur-utama) · [📁 Struktur File](#-struktur-file) · [🛠️ Tech Stack](#️-tech-stack)

</div>

---

## 📖 Tentang FitTrack

**FitTrack** adalah aplikasi web untuk membantu pengguna mencatat, memantau, dan menganalisis perkembangan latihan gym secara terstruktur. Dibuat berdasarkan kebutuhan nyata pengguna gym yang ingin melacak progres mereka secara digital — tanpa harus bergantung pada catatan manual atau spreadsheet.

### Masalah yang Diselesaikan

> Banyak orang gym tidak mencatat progres secara konsisten karena tidak ada tools yang mudah dan cepat dipakai. Akibatnya, mereka sulit tahu apakah berat badan, kekuatan, dan fisik mereka benar-benar berkembang.

FitTrack hadir sebagai solusi:
- ✅ Input cepat — form sederhana, autocomplete nama latihan
- ✅ Visual jelas — grafik, progress bar, dan stat cards
- ✅ Offline-first — tidak perlu internet, data tersimpan di browser
- ✅ Gratis & open-source — tidak ada biaya langganan

---

## ✨ Fitur Utama

### 🔐 Autentikasi
- Register & Login dengan email dan password
- Session tersimpan di browser (tetap login setelah refresh)
- Tombol **Demo Login** — langsung masuk tanpa daftar

### 📊 Dashboard
- Berat badan terkini & perubahan dari awal
- Target berat & progress bar pencapaian
- Jumlah latihan minggu ini + streak harian
- Line chart berat badan (14 hari terakhir)
- Bar chart latihan per hari (minggu ini)
- 5 latihan terbaru + ukuran tubuh terbaru

### 🏋️ Tracker Latihan
- Catat latihan: nama, kategori, set, reps, beban, durasi, catatan
- **Autocomplete** nama latihan berdasarkan kategori
- Edit & hapus latihan
- Filter riwayat: Semua / Hari Ini / Minggu / Bulan
- Bar chart jumlah latihan per kategori

### ⚖️ Monitoring Berat Badan
- Catat berat badan harian + catatan
- Edit & hapus entri
- Line chart dengan filter: 30 hari / 3 bulan / Semua
- Tabel riwayat dengan indikator naik/turun
- Progress bar target berat badan

### 📏 Ukuran Tubuh
- Catat 5 ukuran: Dada, Lengan, Pinggang, Perut, Paha
- **Upload foto progres** — disimpan di browser (base64)
- Radar chart perbandingan ukuran sekarang vs sebelumnya
- Riwayat pengukuran dengan diff (selisih perubahan)

### 🎯 Target
- Set program: Bulking / Cutting / Maintenance
- Target berat badan + estimasi tanggal pencapaian
- Target ukuran tubuh dan kekuatan latihan
- Doughnut chart visual pencapaian
- Estimasi hari tersisa

### 👤 Profil
- Edit nama, umur, gender, tinggi badan, tujuan latihan
- **BMI Calculator** otomatis berdasarkan tinggi + berat terbaru
- Statistik akun: total latihan, entri berat, pengukuran, total waktu
- Kategori latihan favorit

---

## 🚀 Cara Menjalankan

### Metode 1 — Double Click (Paling Mudah)

```
Buka folder FitTrack → Double click index.html
```

Tidak perlu install apapun! Langsung buka di browser.

### Metode 2 — Local Server (Opsional)

```bash
# Python (biasanya sudah tersedia di Mac/Linux)
python3 -m http.server 5500 --directory /path/to/FitTrack

# Lalu buka browser:
# http://localhost:5500/index.html
```

```bash
# Node.js (jika sudah install)
npx serve /path/to/FitTrack -p 5500
```

### Login Demo

Klik tombol **"🚀 Demo — Langsung Masuk"** di halaman login untuk mencoba aplikasi dengan data demo yang sudah terisi:

| Data | Detail |
|---|---|
| 📊 Berat badan | 12 entri — 28 hari terakhir (65 → 67.5 kg) |
| 🏋️ Latihan | 9 sesi — Bench Press, Squat, Deadlift, dll |
| 📏 Ukuran tubuh | 3 pengukuran bulanan |
| 🎯 Target | Bulking 65 → 72 kg (3 bulan) |

---

## 📁 Struktur File

```
FitTrack/
│
├── index.html              ← Halaman Login / Register
├── app.html                ← App utama (semua halaman)
├── README.md               ← Dokumentasi ini
│
├── css/
│   ├── base.css            ← Design tokens, reset, typography
│   ├── components.css      ← Komponen UI (button, card, form, modal, dll)
│   └── animations.css      ← Keyframes & micro-animations
│
└── js/
    ├── storage.js          ← LocalStorage CRUD + seed data demo
    ├── auth.js             ← Login, register, logout, toast, utils
    ├── charts.js           ← Chart.js wrappers (Line, Bar, Radar, Doughnut)
    ├── dashboard.js        ← Logic halaman Dashboard
    ├── workout.js          ← Logic Tracker Latihan
    ├── weight.js           ← Logic Monitoring Berat Badan
    ├── body.js             ← Logic Ukuran Tubuh & foto upload
    ├── targets.js          ← Logic halaman Target
    └── profile.js          ← Logic halaman Profil
```

---

## 🛠️ Tech Stack

| Layer | Teknologi | Keterangan |
|---|---|---|
| **Struktur** | HTML5 | Semantic markup |
| **Styling** | Vanilla CSS | Custom design system, dark mode |
| **Logic** | Vanilla JavaScript (ES6+) | Tanpa framework |
| **Charts** | [Chart.js v4](https://www.chartjs.org/) | Line, Bar, Radar, Doughnut |
| **Icons** | Emoji native | Tanpa dependency |
| **Font** | [Inter](https://fonts.google.com/specimen/Inter) | Google Fonts |
| **Storage** | LocalStorage | Offline-first, no backend |
| **Server** | Tidak diperlukan | Bisa buka via `file://` |

---

## 🗄️ Struktur Data (LocalStorage)

```javascript
// Users
{ id, name, email, password, age, gender, height, goal, createdAt }

// Workouts
{ id, userId, date, name, category, sets, reps, weight, duration, notes }

// Weight Progress
{ id, userId, date, weight, notes }

// Body Measurements
{ id, userId, date, chest, arm, waist, stomach, thigh, photoUrl, notes }

// Body Targets
{ id, userId, goal, startWeight, targetWeight, targetDate, targetChest, targetArm, targetWaist, targetStrength }
```

---

## 📱 Tampilan

| Halaman | Deskripsi |
|---|---|
| Login | Glassmorphism card + animated gradient background |
| Dashboard | Stats grid + 2 charts + recent activity |
| Latihan | Category chart + filtered list + modal form |
| Berat Badan | Line chart + stats + tabel riwayat |
| Ukuran Tubuh | Radar chart + foto upload + history |
| Target | Doughnut chart + goal form |
| Profil | User card + BMI + edit form |

**Responsive** — tampilan menyesuaikan untuk desktop, tablet, dan mobile (hamburger menu).

---

## 🔮 Rencana Pengembangan Lanjutan

- [ ] 🔔 Reminder jadwal latihan (Web Notifications API)
- [ ] 📤 Export data ke PDF / Excel
- [ ] ☁️ Sync ke cloud (Firebase / Supabase)
- [ ] 🧮 Kalkulator BMI & kebutuhan kalori
- [ ] 🤖 AI rekomendasi program latihan
- [ ] 📱 PWA (Progressive Web App) — install di HP
- [ ] 👥 Mode Personal Trainer (multi-user)
- [ ] ⌚ Integrasi smartwatch

---

## 📄 Lisensi

MIT License — bebas digunakan, dimodifikasi, dan didistribusikan.

---

<div align="center">

Dibuat dengan ❤️ untuk komunitas gym Indonesia

**FitTrack** — *Catat. Pantau. Capai Target.*

</div>
# FitTrack
