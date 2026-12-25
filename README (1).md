# PIXORA AI STUDIO (v0.1)
Photo Editor, AI Image Generator, Design Studio. Web (HTML/JS) dibungkus Capacitor.

## Build APK dari HP
1. Buat repository baru di github.com (pakai browser, mode desktop bila perlu).
2. Add file > Upload files: index.html, app.js, package.json, capacitor.config.json, README.md (semua di root).
3. Add file > Create new file, beri nama `.github/workflows/apk.yml`, tempel isi apk.yml, Commit.
4. Tab Actions > Build APK > tunggu centang hijau > unduh artifact pixora-debug-apk.
5. Ekstrak ZIP, buka app-debug.apk, izinkan "Instal aplikasi tidak dikenal".

## API AI
Buat key di https://enter.pollinations.ai lalu tempel di tab AI Generator. Key hanya disimpan di HP, jangan ditulis di kode.
Layanan memakai saldo/kredit; cek ketentuannya.

Penyedia lain: pilih "API kompatibel OpenAI", isi Base URL, model, dan key. Sebagian layanan menolak akses langsung dari aplikasi (CORS) atau ukuran gambar tertentu.

## Catatan
Android membuat folder native saat build. APK debug dari tiap build bisa berbeda tanda tangan: hapus versi lama bila instal ditolak.
Mengembangkan: ubah index.html / app.js, commit, APK dibangun ulang otomatis.
