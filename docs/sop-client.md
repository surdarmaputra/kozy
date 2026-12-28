# Cara mengubah isi website

Semua perubahan dilakukan dari Google Sheet. Tidak ada aplikasi lain dan tidak perlu menghubungi developer untuk perubahan sehari-hari.

Ada dua template dan panduan:

- Template Indonesia: `docs/kozy-sheet-template.xlsx`, dengan tab `Mulai di sini`, `🔒 Ringkasan`, `config`, `lokasi`, `kamar`, dan `denah`.
- Template Inggris: `docs/kozy-sheet-template-en.xlsx`, dengan tab `Start here`, `🔒 Summary`, `config`, `locations`, `rooms`, dan `floor_plan`.

Panduan ini memakai nama tab dan kolom template Indonesia. Template Inggris memakai nama Inggris, dan situs menerima nama Inggris sebagai alias. Rincian tiap tab, kolom, dan key ada di [`sheet-template.md`](sheet-template.md).

## Yang perlu disiapkan

Minimal agar website tampil: tab `config` dan satu baris di tab `lokasi`.

- Di `config`: isi `brand` dan nomor `wa_default` dengan nomor WhatsApp asli. Ganti angka contoh `6280000000000` dengan nomor Anda.
- Di `lokasi`: isi `slug`, `nama`, dan `aktif` = `TRUE`.

Kamar, harga, luas, lantai, foto, dan denah opsional. Situs menyembunyikan bagian yang kosong:

- belum ada kamar: bagian kamar dan tautan kamar disembunyikan, halaman lokasi tetap tampil;
- belum ada harga: label harga disembunyikan;
- belum ada foto: panel foto diganti bidang warna;
- belum ada fasilitas bersama: bagian fasilitas bersama disembunyikan;
- belum ada baris denah: denah lantai memakai daftar kamar biasa.

Sel krem boleh diubah. Sel hijau pucat di tab `🔒 Ringkasan` hanya dibaca. Sel abu-abu di kolom `key` tab `config` terkunci. Tab `Mulai di sini` berisi ringkasan langkah dan arti warna; tab itu tidak dibaca website.

## 1. Membagikan Sheet

1. Buka Google Sheet.
2. Klik File > Share > General access.
3. Pilih Anyone with the link, lalu Viewer.
4. Tutup jendela Share.

Tanpa ini website tidak bisa membaca Sheet. Website lalu memakai salinan terakhir yang tersimpan. Kalau website belum pernah berhasil membaca Sheet, pengunjung melihat halaman `Ketersediaan kamar sedang tidak bisa ditampilkan`.

## 2. Mengatur link Perbarui website

Lakukan sekali saat pertama kali memakai Sheet.

1. Buka tab `Mulai di sini` (template Inggris: `Start here`).
2. Cari bagian `🔄 Perbarui website`. Ada dua sel krem:
   - sel alamat website, berisi contoh `https://namawebsite.com`;
   - sel rahasia dari developer, berisi contoh `GANTI_INI` (template Inggris: `CHANGE_ME`).
3. Ganti sel alamat dengan alamat website Anda, contoh `https://kozy-anda.vercel.app`.
4. Ganti sel rahasia dengan `PURGE_SECRET` dari developer. Rahasia ini juga ada di pengaturan hosting.
5. Tekan Enter. Sel hijau pucat di bawahnya berubah menjadi link `Perbarui website`. Kalau masih tertulis `Isi dua sel krem dulu`, periksa lagi kedua sel krem sudah diganti dan bukan placeholder.
6. Buka link `Perbarui website` untuk mengecek. Halaman itu menyebutkan sumber data dan hasil pembacaan Sheet.

Link ini dipakai dari HP setiap kali ingin memperbarui website. Tanpa link, perubahan tetap muncul sendiri dalam 1-2 menit.

Rahasia ini hanya bisa meminta website membaca ulang Sheet. Jangan menulis rahasia lain di Sheet. Rahasia lain, seperti token atau kunci API, hanya boleh disimpan di pengaturan hosting.

## 3. Mengubah status kamar

Status ada di kolom `status` tab `kamar`.

1. Buka tab `kamar` dari HP atau komputer.
2. Cari baris kamarnya, ketuk kolom `status`, lalu pilih dari dropdown:
   - `kosong`: kamar tersedia. Di website tampil sebagai `Tersedia`.
   - `dibooking`: kamar sedang ditahan. Di website tampil sebagai `Dibooking`.
   - `terisi`: kamar sudah dihuni. Di website tampil sebagai `Terisi`.
3. Buka link `Perbarui website` dari tab `Mulai di sini`, atau tunggu 1-2 menit.
4. Muat ulang website. Di HP, tarik layar ke bawah untuk menyegarkan.

Template Inggris memakai nilai `available`, `booked`, dan `occupied`. Kedua set nilai diterima. Nilai status yang tidak dikenali atau kosong dianggap `terisi`, supaya kamar tidak terlihat bisa dibooking.

## 4. Mengubah harga

1. Buka tab `kamar`, kolom `harga_bulanan`.
2. Tulis angkanya saja, contoh `1850000`. Jangan mengetik `Rp` atau nama mata uang; website menampilkannya otomatis.
3. Kalau harga satu tipe berubah, ubah semua baris kamar bertipe sama supaya seragam. Kalau ada harga berbeda dalam satu tipe, kartu tipe menampilkan harga terendah dengan tanda `+`.
4. Buka link `Perbarui website` atau tunggu 1-2 menit.

Harga yang kosong atau 0 ditampilkan `Tanya kami`, dan harga mulai di halaman depan disembunyikan. Format harga mengikuti `mata_uang` dan bahasa halaman. Website tidak mengonversi nilai mata uang.

## 5. Mengganti foto

1. Unggah foto ke Google Drive.
2. Klik kanan file > Share > Anyone with the link, lalu Viewer.
3. Salin tautan file.
4. Tempel tautan di kolom `foto_urls`:
   - di tab `lokasi` untuk foto lokasi;
   - di tab `kamar` untuk foto kamar dan tipe kamar.
5. Beberapa tautan dipisah koma. Tautan pertama menjadi foto utama.
6. Buka link `Perbarui website` atau tunggu 1-2 menit.

Tautan Google Drive diubah otomatis menjadi thumbnail. Foto pertama lokasi aktif yang punya foto menjadi foto utama halaman depan. Pakai foto mendatar (landscape) yang terang supaya tampil rapi.

## 6. Menambah tipe kamar

Tipe tidak punya tab sendiri. Tipe terbentuk dari kolom `tipe` di tab `kamar`.

1. Buka tab `kamar`.
2. Ketuk kolom `tipe` di baris kamar, lalu pilih nama tipe dari dropdown. Untuk tipe baru, tambahkan namanya lewat Data > Data validation di kolom itu, atau ketik langsung nama tipe di sel.
3. Tulis nama tipe persis sama untuk semua kamar setipe. Huruf besar dan kecil dianggap sama, tetapi ejaan harus sama. `Deluxe AC` dan `Deluxe A/C` dianggap dua tipe berbeda.
4. Isi harga, luas, lantai, fasilitas, dan foto untuk kamar-kamar itu. Kalau harga atau luas berbeda, kartu tipe menampilkan harga terendah dengan `+` atau rentang luas. Fasilitas yang tampil hanya yang dimiliki semua kamar bertipe itu.
5. Buka link `Perbarui website` atau tunggu 1-2 menit.

Tipe baru langsung muncul di halaman lokasi dan di bagian `Pilih kamarmu` halaman depan selama ada kamar `kosong`. Kolom `tipe (opsional)` yang kosong dianggap `Standard`.

## 7. Menambah lokasi

1. Buka tab `lokasi`, lalu tambah satu baris baru di bawah baris terakhir.
2. Isi minimal `slug`, `nama`, dan `aktif` = `TRUE`.
   - `slug`: alamat halaman, huruf kecil tanpa spasi, dan unik. Contoh: `ubud`. Jangan memakai slug yang sama dua kali.
   - `nama`: nama lokasi yang tampil di website.
3. Isi kolom lain bila perlu: `alamat (opsional)`, `gmaps_url (opsional)`, `lat (opsional)`, `lng (opsional)`, `deskripsi (opsional)`, `fasilitas (opsional)`, `nomor_wa (opsional)`, dan `foto_urls (opsional)`. `nomor_wa` boleh kosong; website memakai `wa_default`.
4. Buka tab `kamar`, tambah baris kamar untuk lokasi baru, lalu pilih `slug` lokasi itu di kolom `lokasi_slug`.
5. Buka link `Perbarui website` atau tunggu 1-2 menit.

Halaman `/locations/ubud` langsung tersedia. Bahasa lain memakai awalan: `/en/locations/ubud` atau `/id/locations/ubud`. Rumah lokasi baru langsung muncul di halaman depan.

## 8. Menambah teks bahasa kedua

Website punya dua bahasa: Indonesia dan Inggris. Teks yang diisi dipakai di kedua bahasa kalau padanan bahasa lainnya kosong. Website tidak menerjemahkan otomatis.

1. Tentukan bahasa utama di key `bahasa (opsional)` tab `config`. Isi `id` untuk Indonesia atau `en` untuk Inggris. Template Indonesia sudah berisi `id`; template Inggris sudah berisi `en`.
2. Isi teks utama di kolom tanpa akhiran bahasa. Contoh: `deskripsi (opsional)`, `fasilitas (opsional)`, `tipe (opsional)`, `catatan (opsional)`, atau baris `tagline (opsional)` di tab `config`.
3. Isi teks bahasa lain di kolom berakhiran `_en` pada template Indonesia (atau `_id` pada template Inggris):
   - tab `lokasi`: `deskripsi_en (opsional)` dan `fasilitas_en (opsional)`;
   - tab `kamar`: `tipe_en (opsional)`, `fasilitas_en (opsional)`, dan `catatan_en (opsional)`;
   - tab `config`: baris `tagline_en (opsional)`.
4. Untuk judul dan teks kontak, template belum menyediakan barisnya. Bila perlu, tambahkan baris baru di tab `config` dengan key `judul_utama`, `judul_kamar`, `judul_ketersediaan`, `judul_kontak`, atau `teks_kontak` ditambah akhiran `_en`. Di template Inggris, pakai akhiran `_id`.
5. Buka link `Perbarui website` atau tunggu 1-2 menit.

Biarkan kolom bahasa kedua kosong kalau tidak ingin menerjemahkan: teks utama otomatis dipakai di kedua bahasa. Nama lokasi (`nama`) dan kode kamar (`kode`) tidak diterjemahkan. Nama tipe yang diterjemahkan disatukan per tipe, jadi satu tipe tidak terpecah menjadi dua kartu.

## 9. Mengubah warna, judul, bahasa, dan mata uang

Semua di tab `config`, kolom `value`. Jangan ubah kolom `key`; hanya isi kolom `value`.

### Warna

1. `warna_utama (opsional)`: warna utama website, format `#rrggbb`. Contoh: `#123b2f`. Mengubah warna malam, dinding rumah, atap, jendela terisi, dan tombol utama. Teks disesuaikan otomatis agar tetap terbaca.
2. `warna_aksen (opsional)`: warna aksen, format `#rrggbb`. Contoh: `#ffd873`. Mengubah bidang lampu kuning, jendela tersedia, dan label tersedia.
3. Kosongkan nilainya untuk kembali ke warna bawaan. Warna yang salah format dianggap kosong dan dilaporkan di halaman `Perbarui website`.

### Judul dan identitas

4. `judul_utama (opsional)`: judul besar halaman depan. Kalau kosong, website memakai `Kamar kos yang rasanya seperti pulang` di bahasa Indonesia dan `A boarding house that feels like home` di bahasa Inggris.
5. `judul_kamar (opsional)`: judul bagian daftar kamar. Kalau kosong, memakai `Pilih kamarmu` atau `Pick your room`.
6. `judul_ketersediaan (opsional)`: judul bagian jendela rumah. Kalau kosong, judul dipilih otomatis dari status kamar: `Lampu menyala, kamarnya tersedia`, `Semua kamar belum tersedia`, atau `Semua kamar sedang terisi`.
7. `judul_kontak (opsional)` dan `teks_kontak (opsional)`: judul dan kalimat di bagian kontak. Kalau kosong, memakai `Ada yang mau ditanyakan?` dan teks bawaan.
8. `brand`, `tagline (opsional)`, dan `alamat_kantor (opsional)`: nama website, kalimat pembuka, dan alamat di footer.

### Bahasa dan mata uang

9. `bahasa (opsional)`: isi `id` atau `en`. Mengatur bahasa utama dan bahasa untuk alamat tanpa awalan. Bahasa lain tetap bisa dibuka lewat `/en` atau `/id`.
10. `mata_uang (opsional)`: kode mata uang 3 huruf ISO 4217. Contoh: `IDR`, `USD`, `SGD`. Website hanya mengubah format tampilan harga, tidak mengonversi angkanya.

Setelah mengubah nilai, buka link `Perbarui website` atau tunggu 1-2 menit.

## 10. Menyembunyikan lokasi atau kamar

Jangan hapus barisnya. Ubah kolom `aktif` menjadi `FALSE`.

1. Buka tab `lokasi` atau `kamar`.
2. Di baris yang ingin disembunyikan, ubah `aktif` dari `TRUE` menjadi `FALSE`.
3. Buka link `Perbarui website` atau tunggu 1-2 menit.

Data tetap tersimpan. Ubah kembali menjadi `TRUE` untuk menampilkan lagi. Sel `aktif` yang kosong dianggap `FALSE`, jadi isi `TRUE` untuk baris yang harus tampil.

## 11. Menggambar denah lantai (opsional)

Tab `denah` boleh dikosongkan atau tidak dibuat sama sekali. Tanpa tab ini, denah kamar tampil sebagai daftar kotak per lantai. Boleh digambar sebagian; lantai yang belum punya baris denah memakai daftar biasa.

1. Buka tab `denah`. Satu baris sama dengan satu baris kotak di denah, dari depan ke belakang.
2. Isi `lokasi_slug` (pilih slug dari dropdown), `lantai` (angka, sama dengan `lantai` di tab `kamar`), dan `baris` (`1` paling depan, lalu `2`, `3`, dan seterusnya).
3. Isi `sel` dari kiri ke kanan, dipisah koma. Contoh: `A1, A2, lorong, A3, tangga`.
   - Kode kamar harus sama dengan `kode` di tab `kamar` untuk lokasi dan lantai itu. Huruf besar atau kecil sama saja.
   - `pintu`, `tangga`, `lift`, `lorong` tampil dengan ikon. Nama Inggris `door`, `stairs`, `elevator`, `hallway`, `corridor` juga diterima.
   - Titik `.` berarti kotak kosong.
   - Tulisan lain seperti `WC` atau `Dapur` tampil apa adanya.
4. Kolom `arah (opsional)` boleh kosong. Isi `utara`, `selatan`, `timur`, atau `barat` di salah satu baris lantai untuk menampilkan kompas. Nama Inggris `north`, `south`, `east`, `west` juga diterima.
5. Buka link `Perbarui website` atau tunggu 1-2 menit.

Kalau ada kode kamar yang salah ketik, kamarnya tidak hilang. Kamar yang belum diletakkan muncul di bagian `Belum dipetakan` di bawah denah lantai itu. Setiap lantai yang punya denah tampil dengan judul Denah lantai diikuti nomor lantainya.

## 12. Membaca halaman Perbarui website

Buka link `Perbarui website` dari tab `Mulai di sini` atau dari bookmark yang diberikan developer.

Halaman menampilkan salah satu pesan berikut:

- `Website sudah diperbarui`: berhasil. Buka halaman lokasi lalu tarik ke bawah untuk menyegarkan. Perubahannya terlihat dalam waktu satu menit.
- `Cache dibersihkan, tetapi Sheet tidak bisa dibaca`: belum ada salinan cadangan, jadi pengunjung sementara melihat halaman tidak tersedia. Periksa File > Share > Anyone with the link, Viewer, lalu buka tautan ini sekali lagi.
- `Secret salah`: link tidak cocok dengan `PURGE_SECRET`. Buka lagi dari link di tab `Mulai di sini`, jangan diketik manual.
- `Fitur perbarui belum diaktifkan`: `PURGE_SECRET` masih kosong di pengaturan hosting. Minta developer mengisinya sekali.

Saat berhasil, halaman juga menampilkan:

- `Sumber data`: `Google Sheet (langsung)` berarti website membaca Sheet. `Salinan tersimpan, Sheet tidak terjangkau` berarti Sheet tidak bisa dibaca dan website memakai salinan terakhir. `Data contoh, SHEET_ID belum diisi` berarti website belum dihubungkan ke Sheet.
- `Terbaca`: jumlah lokasi dan kamar aktif yang terbaca (contoh tampilan: 2 lokasi, 27 kamar).
- `Bahasa utama`: `Bahasa Indonesia` atau `English`.
- `Mata uang`: kode mata uang yang dipakai, contoh `IDR`.
- `Tidak ada masalah di Sheet`, atau `Masalah di Sheet` dengan daftar bernomor yang menyebut tab, baris, dan kolom yang perlu diperbaiki.
- `Tidak wajib`: catatan opsional, misalnya tab `denah` tidak ada.
- Tombol `Salin hasil` untuk menyalin ringkasan, dan `Buka website` untuk kembali ke situs.

Perbaiki masalah dari nomor paling atas, lalu buka link `Perbarui website` lagi. Tanpa link, perubahan muncul sendiri dalam 1-2 menit, dan selama Sheet bermasalah pengunjung melihat salinan terakhir yang berhasil dibaca.

## 13. Tampilan halaman depan

Urutan bagian halaman depan:

1. Judul pembuka (`judul_utama`, bawaan `Kamar kos yang rasanya seperti pulang`), `tagline`, tombol `Lihat ${count} kamar tersedia` (angka di layar mengikuti jumlah kamar tersedia; atau `Lihat kamar` saat semua kamar penuh, atau `Lihat lokasi` saat belum ada kamar), dan harga mulai.
2. `Pilih kamarmu` (atau `judul_kamar`): tipe yang masih punya kamar `kosong`, dari yang termurah. Tiap kartu punya tombol `Chat via WhatsApp` dan `Lihat detail`. Kalau semua kamar penuh, semua tipe tetap tampil dengan label `Penuh`. Bagian ini disembunyikan kalau belum ada data kamar.
3. Bagian jendela rumah (judul bawaan `Lampu menyala, kamarnya tersedia`, atau `judul_ketersediaan`): satu rumah untuk satu lokasi aktif. Di tiap rumah, satu baris jendela untuk satu lantai.
   - Baris lantai yang panjang bisa digeser ke samping, tidak turun ke bawah. Jendela kamar tersedia pertama digeser otomatis ke tampilan.
   - Jendela menyala berarti `Tersedia`, bergaris berarti `Dibooking`, abu-abu polos berarti `Terisi`. Ketuk jendela menyala untuk membuka detail kamar. Legenda status ada di atas.
   - Kalau lokasi lebih dari 6, hanya 6 rumah pertama yang tampil. Tombol `Tampilkan semua lokasi (${count})` (angka sesuai jumlah lokasi) menampilkan sisanya.
   - Kalau belum ada kamar sama sekali, judul bagian menjadi `Lokasi` dan tiap rumah hanya menampilkan kartu lokasi tanpa jendela.
4. `Dipakai bersama`, `Dipakai bersama, di kedua lokasi`, atau `Dipakai bersama, di semua lokasi`: fasilitas yang dimiliki semua lokasi aktif. Disembunyikan kalau tidak ada.
5. Bagian kontak `Ada yang mau ditanyakan?` dengan tombol `Chat via WhatsApp`, lalu footer.

Header menampilkan nama `brand`, tautan `Kamar` dan `Lokasi` bila relevan, serta pilihan bahasa Indonesia dan Inggris. Bahasa bawaan mengikuti `bahasa (opsional)`; bahasa lain bisa dibuka lewat `/en` atau `/id`. Halaman lokasi ada di `/locations/<slug>` (bahasa lain: `/en/locations/<slug>` atau `/id/locations/<slug>`). Bagian yang datanya kosong disembunyikan, tidak menampilkan angka 0 atau gambar rusak.

## 14. Kalau ada yang aneh

- Perubahan belum terlihat: buka link `Perbarui website`, lalu muat ulang halaman. Tanpa link, tunggu 1-2 menit.
- Muncul `Ketersediaan kamar sedang tidak bisa ditampilkan`: website belum bisa membaca Sheet dan belum punya salinan. Periksa sharing dan nama tab.
- Website menampilkan data lama: periksa `Sumber data` di halaman `Perbarui website`. Kalau tertulis `Salinan tersimpan, Sheet tidak terjangkau`, periksa File > Share > Anyone with the link, Viewer.
- Muncul `Masalah di Sheet`: perbaiki tab, baris, dan kolom yang disebut, lalu buka link `Perbarui website` lagi.
- Kamar atau lokasi tidak muncul: periksa `aktif` = `TRUE`, nilai `status`, dan `lokasi_slug` sama dengan `slug` di tab `lokasi`.
- Foto tidak tampil: pastikan file di Google Drive dibagikan Anyone with the link, lalu tempel tautan file, bukan tautan folder.
- Harga atau mata uang salah: periksa `harga_bulanan` berupa angka dan `mata_uang` berupa kode 3 huruf. Website tidak mengonversi mata uang.
