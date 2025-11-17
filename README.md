# ⚡ Reaction Time Test - Game 10 Level

Game berbasis web untuk mengukur dan melatih kecepatan reaksi klik Anda melalui 10 level yang semakin menantang!

## 🎮 Fitur Utama

### 10 Level Progresif
1. **Level 1-3 (Mudah)**: Target besar dengan delay lambat - cocok untuk pemula
2. **Level 4-6 (Sedang)**: Target medium dengan kecepatan meningkat
3. **Level 7-9 (Sulit)**: Target kecil dengan kemunculan sangat cepat
4. **Level 10 (Ultimate)**: Target sangat kecil dengan delay minimal - ujian tertinggi!

### Teknologi & Implementasi

#### ✨ Canvas API
- Animasi smooth untuk munculnya target
- Efek partikel saat target diklik
- Gradient dan glow effect pada target
- Animasi skala yang halus

#### 💾 LocalStorage
- Menyimpan progress level tertinggi
- Menyimpan waktu terbaik per level
- Data tersimpan di browser (tidak hilang saat reload)
- Fitur reset progress

#### 📱 Mobile-Friendly
- Touch events support (tap = click)
- Responsive design untuk semua ukuran layar
- UI optimal untuk mobile dan tablet
- Prevent zoom dan scroll saat bermain

#### 🎨 CSS Animations
- Smooth transitions pada semua elemen
- Bounce, fade, dan pulse animations
- Gradient backgrounds yang menarik
- Feedback visual untuk setiap interaksi

## 🎯 Cara Bermain

1. Buka `index.html` di browser
2. Klik **"Mulai Bermain"** untuk melihat level selection
3. Pilih level yang ingin dimainkan (level terkunci sampai level sebelumnya diselesaikan)
4. Klik **"Mulai"** untuk memulai putaran
5. Tunggu hingga target muncul (JANGAN klik sebelumnya!)
6. Klik target secepat mungkin
7. Selesaikan 5 putaran per level
8. Lihat statistik dan waktu reaksi Anda

## 📊 Sistem Scoring

- Setiap level memiliki 5 putaran
- Waktu reaksi diukur dalam milidetik (ms)
- Waktu terbaik, rata-rata, dan terburuk ditampilkan
- Record waktu tersimpan untuk setiap level
- Level baru terbuka setelah menyelesaikan level sebelumnya

## 🎨 Konfigurasi Level

| Level | Nama | Ukuran Target | Delay | Kesulitan |
|-------|------|---------------|-------|-----------|
| 1 | Pemula | 120px | 2000ms | Mudah |
| 2 | Santai | 110px | 1800ms | Mudah |
| 3 | Normal | 100px | 1500ms | Mudah |
| 4 | Menengah | 90px | 1200ms | Sedang |
| 5 | Cepat | 80px | 1000ms | Sedang |
| 6 | Lincah | 70px | 800ms | Sedang |
| 7 | Sulit | 60px | 600ms | Sulit |
| 8 | Expert | 50px | 500ms | Sulit |
| 9 | Master | 40px | 400ms | Sulit |
| 10 | Ultimate | 30px | 300ms | Ultimate |

## 🛠️ Struktur File

```
game-reaction-time-test/
├── index.html      # Struktur HTML utama
├── style.css       # Styling dan animasi
├── game.js         # Logika game dan Canvas API
├── LICENSE         # Lisensi
└── README.md       # Dokumentasi
```

## 🚀 Instalasi & Menjalankan

1. Clone atau download repository ini
2. Buka file `index.html` di browser modern (Chrome, Firefox, Safari, Edge)
3. Tidak perlu instalasi tambahan atau server!

## 💡 Tips Bermain

- Fokus pada titik tengah layar
- Jangan tegang - rileks untuk reaksi lebih cepat
- Latihan konsisten akan meningkatkan waktu reaksi
- Waktu reaksi rata-rata manusia: 200-300ms
- Waktu reaksi bagus: di bawah 200ms
- Waktu reaksi excellent: di bawah 150ms

## 🎯 Fitur Teknis

### Canvas API
```javascript
- Smooth target animations
- Particle effects
- Gradient rendering
- Request animation frame untuk performa optimal
```

### LocalStorage
```javascript
- Menyimpan highestLevel
- Menyimpan levelBestTimes untuk setiap level
- Auto-save setelah selesai level
```

### Touch Events
```javascript
- Support untuk touch dan click
- Prevent default behavior
- Optimal untuk mobile gaming
```

### Responsive Design
```javascript
- Breakpoints: 768px, 480px
- Flexible grid layouts
- Scalable fonts dengan clamp()
- Adaptive canvas size
```

## 🌟 Browser Support

- Chrome/Edge (Recommended)
- Firefox
- Safari
- Opera
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 Lisensi

Lihat file `LICENSE` untuk informasi lisensi.

## 🎮 Selamat Bermain!

Uji kecepatan reaksi Anda dan tantang diri sendiri untuk mencapai Level 10! 🏆
