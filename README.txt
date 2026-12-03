PERBAIKAN BUKU TAMU SMK TI DWIGUNA

File:
- index.html: halaman utama dengan desain asli yang dipertahankan, ditambah area QR dan scan.
- app.js: logika simpan tamu, buat QR otomatis, unduh QR, scan kamera, dan catat kedatangan.
- style.css: stylesheet yang dikirim sebelumnya (halaman index memakai CSS internal).
- database.sql: rancangan database MySQL dari file awal.

CARA MEMASANG:
1. Cadangkan folder website lama.
2. Salin index.html dan app.js dari folder ini ke folder website kamu, menggantikan file lama.
3. Pastikan keduanya berada dalam folder yang sama.
4. Buka folder itu dengan VS Code, jalankan index.html melalui Live Server.
5. Pastikan internet aktif karena library QR dan scanner dimuat dari CDN.
6. Isi formulir. Setelah klik SIMPAN DATA TAMU, QR akan muncul di bawah formulir.
7. Klik UNDUH QR CODE untuk menyimpan PNG.
8. Untuk scan, buka bagian Scan QR Code Kedatangan, klik MULAI SCAN KAMERA dan izinkan kamera.

CATATAN PENTING:
Versi ini menggunakan localStorage, bukan database MySQL yang sudah tersambung.
Data hanya tersedia pada browser/perangkat tempat tamu didaftarkan. Agar QR yang
dipindai di HP petugas bisa menemukan data yang didaftarkan di komputer lain,
diperlukan backend/API dan database bersama. Kamera membutuhkan localhost atau HTTPS.
