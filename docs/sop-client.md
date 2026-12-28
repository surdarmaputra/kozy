# Cara mengubah isi website

Semua perubahan dilakukan dari Google Sheet. Tidak ada aplikasi lain,
tidak perlu menghubungi developer.

Di dalam Sheet:

- Tab **Mulai di sini** berisi panduan singkat, link **Perbarui website**, dan
  arti warna.
- Tab **🔒 Ringkasan** hanya dibaca. Isinya jumlah kamar `kosong`, `dibooking`,
  `terisi`, dan harga terendah per lokasi, terisi otomatis oleh rumus.
- Tab yang boleh diubah: `config`, `lokasi`, `kamar`, dan `denah` (opsional).
  Sel krem boleh diubah, sel hijau pucat hanya dibaca, dan sel abu-abu
  terkunci. Catatan tiap kolom muncul saat nama kolom disentuh atau diarahkan.

## Tampilan halaman depan

Urutannya dari atas:

1. Judul "Kamar kos yang rasanya seperti pulang", kalimat `tagline`, tombol
   untuk melihat kamar, harga terendah, dan foto.
2. **Pilih kamarmu**: tipe yang masih punya kamar tersedia, dari yang termurah.
3. **Lampu menyala, kamarnya tersedia**: satu gambar rumah per lokasi, jendelanya
   adalah kamar. Jendela yang menyala adalah kamar berstatus `kosong`.
4. Fasilitas yang dimiliki semua lokasi aktif.
5. **Ada yang mau ditanyakan?** berisi tombol WhatsApp.

## 1. Mengubah status kamar

1. Buka Google Sheet dari HP, pilih tab `kamar`.
2. Cari baris kamarnya, ketuk kolom `status`, pilih dari dropdown:
   `kosong`, `dibooking`, atau `terisi`.
3. Buka bookmark **Perbarui website**.
4. Buka website, tarik layar ke bawah untuk refresh. Kotak kamar di denah
   sudah berubah: tersedia berwarna kuning penuh, dibooking bergaris tepi dengan
   isi kuning muda, dan terisi abu-abu kehijauan polos.

Tanpa langkah 3 pun perubahan tetap muncul sendiri dalam 1-2 menit.
Bookmark itu hanya untuk yang tidak mau menunggu.

## 2. Mengubah harga

Tab `kamar`, kolom `harga_bulanan`. Tulis angkanya saja, misal `1850000`.
Kalau harga satu tipe naik, ubah **semua** baris kamar bertipe itu supaya
harganya tetap seragam. Lalu buka bookmark **Perbarui website**.

## 3. Menambah tipe kamar baru

Tidak ada tab khusus untuk tipe kamar. Tipe terbentuk sendiri dari kolom `tipe`
di tab `kamar`.

1. Tambahkan nama tipe baru ke dropdown kolom `tipe`
   (Data > Data validation di kolom itu).
2. Isi kolom `tipe` di baris kamar yang bersangkutan dengan nama itu.
3. Pastikan harga, luas, dan fasilitas semua kamar bertipe sama diisi sama.
4. Buka bookmark **Perbarui website**.

Tipe baru langsung muncul di halaman lokasi, dan di **Pilih kamarmu** pada
halaman depan selama masih ada kamarnya yang `kosong`.

## 4. Menambah lokasi baru

1. Tab `lokasi`, tambah satu baris di paling bawah.
2. Isi minimal `slug`, `nama`, `alamat`, dan `aktif` = `TRUE`.
   `slug` ditulis huruf kecil tanpa spasi, contoh `ubud`.
   Kolom `nomor_wa` boleh dikosongkan kalau memakai nomor utama.
3. Tab `kamar`, tambah baris kamarnya. Kolom `lokasi_slug` pilih dari dropdown.
4. Buka bookmark **Perbarui website**.
5. Halaman `/locations/ubud` langsung ada, dan rumahnya muncul di halaman
   depan.

## 5. Menyembunyikan lokasi atau kamar

Jangan hapus barisnya. Ubah kolom `aktif` menjadi `FALSE`.
Datanya tetap tersimpan dan bisa ditampilkan lagi kapan saja.

## 6. Mengganti foto

1. Unggah foto ke Google Drive, klik kanan > Share > **Anyone with the link**.
2. Salin tautannya ke kolom `foto_urls`. Beberapa foto dipisah koma.
3. Buka bookmark **Perbarui website**.

Foto kamar paling menentukan tampilan website. Pakai foto yang terang dan
mendatar (landscape).

## 7. Menggambar denah lantai (opsional)

Kalau ingin denah kamar terlihat seperti tata letak asli, bukan sekadar daftar
kotak, isi tab `denah`. Boleh dikosongkan, boleh digambar sebagian saja.

1. Tab `denah`. Satu baris untuk satu baris kotak di denah, dari depan ke
   belakang. Isi `lokasi_slug`, `lantai`, dan `baris` (`1`, `2`, `3`).
2. Kolom `sel`: tulis isi kotak dari kiri ke kanan, dipisah koma. Contoh:
   `A1, A2, lorong, A3, tangga`.
   - Kode kamar harus sama dengan kolom `kode` di tab `kamar`.
   - Kata `pintu`, `tangga`, `lift`, `lorong` tampil dengan ikon.
   - Titik (`.`) berarti kotak kosong.
   - Tulisan lain seperti `WC` atau `Dapur` tampil apa adanya.
3. Kolom `arah` boleh dikosongkan. Isi `utara`, `selatan`, `timur`, atau `barat`
   di salah satu baris lantai untuk menampilkan kompas.
4. Buka bookmark **Perbarui website**.

Kalau ada kode kamar yang salah ketik, kamarnya tidak hilang. Kamar yang belum
diletakkan muncul di bagian **Belum dipetakan** di bawah denah lantai itu.

## Kalau ada yang aneh

Buka bookmark **Perbarui website** (link-nya juga ada di tab **Mulai di
sini**). Halaman itu menyebutkan:

- **Sumber data**: harus tertulis "Google Sheet (langsung)". Kalau tertulis "Salinan tersimpan, Sheet tidak terjangkau" atau "Data contoh, SHEET_ID belum diisi", berarti website tidak bisa membaca Sheet. Cek File > Share, pastikan masih **Anyone with the link, Viewer**.
- **Terbaca**: jumlah lokasi dan kamar yang berhasil dibaca.
- **Baris yang dilewati**: nomor baris yang datanya belum lengkap. Perbaiki baris itu di Sheet, lalu buka bookmark lagi.

Kalau Sheet bermasalah, yang tampil adalah salinan terakhir yang berhasil
dibaca website. Kalau website belum pernah berhasil membaca Sheet sama sekali,
muncul halaman "sementara tidak tersedia" sampai Sheet bisa dibaca lagi.
