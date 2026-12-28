# Struktur Google Sheet

Satu spreadsheet dengan enam tab, berurutan:

1. `Mulai di sini`: panduan singkat untuk pemilik kos, cara memperbarui website, dan arti warna. Tidak dibaca website.
2. `🔒 Ringkasan`: hanya dibaca, terisi otomatis oleh rumus. Tidak dibaca website.
3. `config`: pengaturan website. Wajib ada.
4. `lokasi`: daftar lokasi. Wajib ada, minimal satu baris aktif.
5. `kamar`: daftar kamar. Opsional.
6. `denah`: gambar denah lantai. Opsional.

Yang wajib untuk website tampil hanya `config` dan satu baris di `lokasi`. Kamar, harga, luas, lantai, foto, dan denah boleh kosong; website menyembunyikan bagian yang kosong.

Warna tab di template: `Mulai di sini` kuning, `🔒 Ringkasan` hijau tua, dan tab data hijau.

Dokumen ini menjelaskan template Indonesia,
[`docs/kozy-sheet-template.xlsx`](kozy-sheet-template.xlsx). Template Inggris ada di
[`docs/kozy-sheet-template-en.xlsx`](kozy-sheet-template-en.xlsx) dan dijelaskan di
[`sheet-template-en.md`](sheet-template-en.md). Nama tab, kolom, key, dan nilai bahasa Inggris diterima sebagai alias, tetapi nama Indonesia adalah nama utama yang dipakai kode. Jangan mengganti nama tab atau nama kolom di baris pertama. Baris pertama tiap tab data adalah header.

## Warna dan catatan kolom

| Warna                | Arti                                                         |
| -------------------- | ------------------------------------------------------------ |
| Hijau tua `1F4D3A`   | Nama kolom wajib di baris 1                                  |
| Hijau muda `3F9B4F`  | Nama kolom opsional di baris 1, berakhiran `(opsional)`      |
| Krem `FCF3E0`        | Sel yang boleh diubah                                        |
| Hijau pucat `F3F7F1` | Sel yang hanya dibaca, terisi otomatis di tab `🔒 Ringkasan` |
| Abu-abu              | Sel terkunci, jangan diubah (`key` di tab `config`)          |

Setiap kolom di tab data punya catatan sel berisi `WAJIB` atau `Opsional`, jenis isian, dan contoh. Arahkan kursor ke nama kolom untuk membaca catatannya. Tanda `(opsional)` di header boleh tetap ada atau dihapus; pembaca Sheet mengabaikannya.

Tab data (`config`, `lokasi`, `kamar`, `denah`) tidak memakai rumus. Rumus hanya ada di tab `🔒 Ringkasan`.

## Template siap pakai

Template ada di [`docs/kozy-sheet-template.xlsx`](kozy-sheet-template.xlsx) (Indonesia, sudah terisi data contoh) dan [`docs/kozy-sheet-template-en.xlsx`](kozy-sheet-template-en.xlsx) (Inggris). Unggah file `.xlsx` ke Google Drive, buka dengan Google Sheets, lalu isi datanya.

Untuk membuat template berisi data kost lain:

```sh
python3 scripts/make-sheet-template.py --lang id --data path/data.json --out path/hasil.xlsx
python3 scripts/make-sheet-template.py --lang en --data path/data-en.json --out path/hasil-en.xlsx
```

Tanpa argumen, skrip membuat template Indonesia dari `src/data/snapshot.json`. `--lang en` memakai `scripts/sample-en.json`. Kunci `denah` di JSON boleh tidak ada. Setelah menyimpan, skrip membaca ulang file dan gagal kalau header atau baris tab data tidak sama dengan data masukan.

## Tab `Mulai di sini`

Panduan singkat untuk pemilik kos: cara kerja, apa yang boleh dan tidak boleh diubah, arti warna, dua sel krem untuk link `Perbarui website`, dan langkah kalau ada yang aneh. Panduan lengkap untuk pemilik kos ada di [`sop-client.md`](sop-client.md) dan versi Inggrisnya di [`owner-guide.md`](owner-guide.md).

Dua sel krem di bagian `🔄 Perbarui website` diisi alamat website (contoh `https://namawebsite.com`) dan rahasia `PURGE_SECRET` dari developer (placeholder `GANTI_INI`). Setelah keduanya diganti, rumus `HYPERLINK` di sel hijau pucat di bawahnya membentuk link `/purge?secret=...` dengan label `Perbarui website`.

## Tab `🔒 Ringkasan`

Hanya dibaca dan terisi otomatis oleh rumus:

- Total kamar aktif dan jumlah kamar berstatus `kosong`, `dibooking`, `terisi`.
- Satu baris per lokasi (dari `lokasi!A2:A21`, sampai 20 lokasi): nama, tiga jumlah status, dan harga terendah di antara kamar `kosong` untuk lokasi itu. Tanda `-` dipakai kalau lokasi tidak punya kamar `kosong`.

Rumus menghitung kamar yang kolom `aktif`-nya bukan `FALSE` dan jumlah baris hingga 400. Jangan mengetik di atas rumus.

## Tab `config`

Dua kolom: `key` (terkunci, wajib) dan `value` (krem, wajib diisi sesuai jenis key). Hanya kolom `value` yang boleh diubah. Baris key di template:

| key                             | Wajib?   | Nilai dan arti                                                                                                                                                                  |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand`                         | Wajib    | Teks. Nama yang tampil di header, judul tab browser, footer, dan hak cipta.                                                                                                     |
| `tagline (opsional)`            | Opsional | Teks. Satu kalimat di bawah judul halaman depan. Kosong berarti memakai deskripsi bawaan halaman.                                                                               |
| `wa_default`                    | Wajib    | Nomor WhatsApp utama: digit saja, diawali kode negara, tanpa `+`, tanpa spasi, 8 sampai 15 digit, tidak diawali `0`. Contoh `6281234567890`. Ganti placeholder `6280000000000`. |
| `alamat_kantor (opsional)`      | Opsional | Teks. Alamat yang tampil di footer.                                                                                                                                             |
| `bahasa (opsional)`             | Opsional | `id` atau `en` (juga menerima `indonesia` atau `english`). Bahasa utama website dan bahasa alamat tanpa awalan. Kosong atau nilai lain dianggap `id`. Template berisi `id`.     |
| `mata_uang (opsional)`          | Opsional | Kode mata uang ISO 4217 3 huruf, contoh `IDR` atau `USD`. Mengatur format harga, bukan mengonversi angka. Kosong atau tidak valid dianggap `IDR`. Template berisi `IDR`.        |
| `warna_utama (opsional)`        | Opsional | Warna utama berformat `#rrggbb`, contoh `#123b2f`. Kosong berarti memakai warna bawaan.                                                                                         |
| `warna_aksen (opsional)`        | Opsional | Warna aksen berformat `#rrggbb`, contoh `#ffd873`. Kosong berarti memakai warna bawaan.                                                                                         |
| `judul_utama (opsional)`        | Opsional | Teks. Judul besar halaman depan. Kosong berarti memakai judul bawaan bahasa halaman (`Kamar kos yang rasanya seperti pulang` / `A boarding house that feels like home`).        |
| `judul_kamar (opsional)`        | Opsional | Teks. Judul bagian daftar kamar. Kosong berarti `Pilih kamarmu` / `Pick your room`.                                                                                             |
| `judul_ketersediaan (opsional)` | Opsional | Teks. Judul bagian jendela rumah. Kosong berarti judul otomatis sesuai status kamar.                                                                                            |
| `judul_kontak (opsional)`       | Opsional | Teks. Judul bagian kontak. Kosong berarti `Ada yang mau ditanyakan?` / `Have a question?`.                                                                                      |
| `teks_kontak (opsional)`        | Opsional | Teks. Kalimat di bagian kontak. Kosong berarti memakai kalimat bawaan.                                                                                                          |
| `tagline_en (opsional)`         | Opsional | Teks Inggris untuk `tagline`. Kosong berarti bahasa Inggris memakai `tagline`.                                                                                                  |

Nilai yang salah dilaporkan di halaman `Perbarui website`:

- `wa_default` hilang, kosong, masih placeholder `6280000000000`, diawali `0`, atau panjangnya bukan 8 sampai 15 digit.
- `bahasa` bukan `id`, `indonesia`, `en`, atau `english`.
- `mata_uang` bukan kode ISO 4217 yang dikenal.
- `warna_utama` atau `warna_aksen` bukan `#rrggbb`.

Untuk teks bahasa kedua, template hanya menyediakan baris `tagline_en (opsional)`. Website juga menerima baris tambahan dengan key `judul_utama`, `judul_kamar`, `judul_ketersediaan`, `judul_kontak`, atau `teks_kontak` ditambah akhiran `_en` (atau akhiran `_id` di template Inggris) kalau ditambahkan sendiri.

## Format angka dan teks

Google Sheets mengekspor teks yang tampil, bukan nilai mentahnya. Karena itu:

- `harga_bulanan`, `lantai`, `luas_m2`, dan `baris` berformat angka `0`: tanpa titik ribuan, tanpa mata uang, dan tanpa satuan.
- `lat` dan `lng` berformat angka `0.0000##` dengan titik desimal.
- Kolom lain, termasuk `value` di `config`, `kode`, `nomor_wa`, dan `aktif`, berformat teks `@`.

Jangan mengetik satuan seperti `Rp` atau `m2` di kolom angka.

## Tab `lokasi`

Minimal satu baris dengan `slug`, `nama`, dan `aktif` = `TRUE`. Satu baris untuk satu lokasi.

| Kolom                     | Wajib?   | Isi dan nilai yang diterima                                                                                                   | Contoh                                                     |
| ------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `slug`                    | Wajib    | Alamat halaman, huruf kecil tanpa spasi, unik. Tidak boleh sama dengan baris lain.                                            | `canggu`                                                   |
| `nama`                    | Wajib    | Nama lokasi yang tampil di website.                                                                                           | `Kozy Canggu`                                              |
| `alamat (opsional)`       | Opsional | Alamat lengkap lokasi. Kosong berarti alamat disembunyikan.                                                                   | `Jl. Pantai Berawa No. 88, Tibubeneng, Kuta Utara, Badung` |
| `gmaps_url (opsional)`    | Opsional | Tautan Google Maps untuk tombol rute.                                                                                         | `https://maps.google.com/?q=-8.6478,115.1385`              |
| `lat (opsional)`          | Opsional | Lintang peta, angka dengan titik desimal. Kosong atau 0 berarti peta tidak ditampilkan kecuali `gmaps_url` diisi.             | `-8.6478`                                                  |
| `lng (opsional)`          | Opsional | Bujur peta, angka dengan titik desimal.                                                                                       | `115.1385`                                                 |
| `deskripsi (opsional)`    | Opsional | Dua sampai tiga kalimat tentang lokasi. Kosong berarti bagian deskripsi disembunyikan.                                        | `Jalan kaki sepuluh menit ke Pantai Berawa.`               |
| `fasilitas (opsional)`    | Opsional | Fasilitas bersama, dipisah koma. Kosong berarti bagian fasilitas disembunyikan.                                               | `Wi-Fi, Dapur bersama, Parkir motor`                       |
| `nomor_wa (opsional)`     | Opsional | Nomor WhatsApp khusus lokasi, digit dengan kode negara tanpa `+` atau spasi. Kosong berarti memakai `wa_default` di `config`. | `6281234567890`                                            |
| `foto_urls (opsional)`    | Opsional | Tautan foto dipisah koma. Foto pertama menjadi foto utama lokasi.                                                             | `https://drive.google.com/...`                             |
| `aktif`                   | Wajib    | `TRUE` untuk tampil, `FALSE` untuk menyembunyikan tanpa menghapus baris. Sel kosong dianggap `FALSE`.                         | `TRUE`                                                     |
| `deskripsi_en (opsional)` | Opsional | Deskripsi bahasa Inggris. Kosong berarti memakai `deskripsi`.                                                                 |                                                            |
| `fasilitas_en (opsional)` | Opsional | Fasilitas bahasa Inggris, dipisah koma. Kosong berarti memakai `fasilitas`.                                                   |                                                            |

`nama` dan `slug` tidak diterjemahkan. Lokasi dengan `aktif` = `FALSE` tidak tampil di halaman depan, footer, atau navigasi.

## Tab `kamar`

Satu baris untuk satu kamar fisik. Tab ini opsional. Kalau tab `kamar` tidak ada atau kosong, website menyembunyikan bagian kamar dan halaman lokasi tetap tampil dengan foto, deskripsi, fasilitas, dan peta.

| Kolom                      | Wajib?   | Isi dan nilai yang diterima                                                                                                                                            | Contoh                         |
| -------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `kode`                     | Wajib    | Kode kamar, tampil di denah kamar. Sebaiknya unik dalam satu lokasi dan sama dengan token di tab `denah`.                                                              | `A1`                           |
| `lokasi_slug`              | Wajib    | Harus sama persis dengan `slug` di tab `lokasi`.                                                                                                                       | `canggu`                       |
| `lantai (opsional)`        | Opsional | Nomor lantai, angka bulat. Mengelompokkan kamar per lantai di halaman depan dan denah.                                                                                 | `1`                            |
| `luas_m2 (opsional)`       | Opsional | Luas kamar dalam meter persegi, angka saja. Kosong atau 0 berarti luas disembunyikan.                                                                                  | `12`                           |
| `tipe (opsional)`          | Opsional | Nama tipe bebas, pilih dari dropdown atau ketik. Tulis sama persis untuk kamar setipe. Kosong dianggap `Standard`.                                                     | `Standard`                     |
| `harga_bulanan (opsional)` | Opsional | Harga sewa per bulan, angka saja tanpa mata uang dan tanpa pemisah ribuan. Kosong atau 0 ditampilkan `Tanya kami` dan harga mulai disembunyikan.                       | `1250000`                      |
| `status`                   | Wajib    | Salah satu dari `kosong`, `dibooking`, atau `terisi`. Nama Inggris `available`, `booked`, `occupied` juga diterima. Nilai kosong atau tidak dikenal dianggap `terisi`. | `kosong`                       |
| `fasilitas (opsional)`     | Opsional | Fasilitas kamar, dipisah koma. Fasilitas yang tampil di kartu tipe hanya yang dimiliki semua kamar bertipe itu.                                                        | `AC, Kasur 160x200`            |
| `foto_urls (opsional)`     | Opsional | Tautan foto dipisah koma. Foto pertama menjadi foto utama kamar dan calon foto tipe.                                                                                   | `https://drive.google.com/...` |
| `catatan (opsional)`       | Opsional | Satu kalimat, boleh kosong. Tampil saat kamar diketuk, dan kamar diberi ikon catatan di denah.                                                                         | `Ditahan sampai 18 September`  |
| `aktif`                    | Wajib    | `TRUE` untuk tampil, `FALSE` untuk menyembunyikan tanpa menghapus baris. Sel kosong dianggap `FALSE`.                                                                  | `TRUE`                         |
| `tipe_en (opsional)`       | Opsional | Nama tipe bahasa Inggris. Kosong berarti memakai `tipe`.                                                                                                               |                                |
| `fasilitas_en (opsional)`  | Opsional | Fasilitas kamar bahasa Inggris, dipisah koma. Kosong berarti memakai `fasilitas`.                                                                                      |                                |
| `catatan_en (opsional)`    | Opsional | Catatan kamar bahasa Inggris. Kosong berarti memakai `catatan`.                                                                                                        |                                |

Nilai status yang ditampilkan di website:

| Nilai di Sheet Indonesia | Nilai di Sheet Inggris | Label tampilan Indonesia | Label tampilan Inggris |
| ------------------------ | ---------------------- | ------------------------ | ---------------------- |
| `kosong`                 | `available`            | `Tersedia`               | `Available`            |
| `dibooking`              | `booked`               | `Dibooking`              | `Booked`               |
| `terisi`                 | `occupied`             | `Terisi`                 | `Occupied`             |

Aturan penting soal `tipe`:

- Kolom `tipe` mengelompokkan kamar menjadi daftar tipe di halaman lokasi. `Deluxe AC` dan `deluxe ac` dianggap tipe yang sama, tetapi `Deluxe AC` dan `Deluxe A/C` menjadi dua tipe.
- Satu tipe sebaiknya satu harga, satu luas, dan satu daftar fasilitas. Kalau harga berbeda-beda, kartu tipe menampilkan harga terendah dengan tanda `+`. Kalau luas berbeda, kartu menampilkan rentang luas.
- Fasilitas yang ditampilkan adalah irisan, yaitu hanya yang dimiliki semua kamar bertipe itu.

Kolom wajib untuk tab `kamar` menurut pemeriksa Sheet: `kode`, `lokasi_slug`, `status`. Template juga mewajibkan `aktif` diisi `TRUE` atau `FALSE` supaya baris tidak tersembunyi.

## Tab `denah` (opsional)

Menggambar tata letak tiap lantai supaya calon penyewa bisa membayangkan posisi kamar: baris, lorong, pintu, tangga, lift, dan arah mata angin. Boleh dikosongkan atau tidak dibuat sama sekali. Tanpa tab ini, denah kamar tampil sebagai daftar kotak kamar per lantai. Bisa juga digambar sebagian; lantai tanpa baris denah memakai daftar biasa.

Satu baris di tab ini sama dengan satu baris kotak di denah, dari depan ke belakang. Semua kolom wajib diisi kecuali `arah (opsional)`.

| Kolom             | Wajib?   | Isi dan nilai yang diterima                                                                                         | Contoh                       |
| ----------------- | -------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `lokasi_slug`     | Wajib    | Harus sama persis dengan `slug` di tab `lokasi`.                                                                    | `canggu`                     |
| `lantai`          | Wajib    | Angka, sama dengan `lantai` di tab `kamar`.                                                                         | `1`                          |
| `baris`           | Wajib    | Urutan baris denah. `1` paling depan, lalu `2`, `3`, dan seterusnya.                                                | `2`                          |
| `sel`             | Wajib    | Isi kotak dari kiri ke kanan, dipisah koma. Kode kamar, penanda, titik, atau teks bebas.                            | `A1, A2, lorong, A3, tangga` |
| `arah (opsional)` | Opsional | Arah mata angin di salah satu baris lantai: `utara`, `selatan`, `timur`, atau `barat`. Kosong berarti tanpa kompas. | `utara`                      |

Isi yang dikenali di kolom `sel`:

- Kode kamar seperti `A1`. Harus cocok dengan `kode` di tab `kamar` untuk lokasi dan lantai yang sama. Huruf besar atau kecil sama saja.
- `pintu`, `tangga`, `lift`, `lorong` tampil dengan ikon. Nama Inggris `door`, `stairs`, `elevator`, `hallway`, dan `corridor` juga diterima.
- Titik `.` berarti kotak kosong, dipakai untuk merapikan posisi.
- Tulisan lain seperti `WC`, `Dapur`, atau `Mushola` tampil apa adanya sebagai penanda.

Nilai `arah` yang tidak dikenali dianggap kosong. Kode kamar yang salah ketik tidak membuat kamarnya hilang: kamar yang belum diletakkan di denah muncul di bagian `Belum dipetakan` di bawah denah lantainya. Tab `denah` yang tidak ada hanya dicatat sebagai catatan opsional di halaman `Perbarui website`.

## Data validation dan format di template

Template `.xlsx` sudah membawa dropdown, warna status, catatan kolom, dan komentar:

1. `lokasi!K2:K200` (`aktif`): dropdown `TRUE,FALSE`.
2. `kamar!G2:G400` (`status`): dropdown `kosong`, `dibooking`, `terisi` dengan warna status.
3. `kamar!B2:B400` (`lokasi_slug`): dropdown dari `lokasi!A2:A50`.
4. `kamar!E2:E400` (`tipe`): dropdown berisi nama tipe yang sudah ada. Tambah item baru setiap kali ada tipe baru.
5. `kamar!K2:K400` (`aktif`): dropdown `TRUE,FALSE`.
6. `denah!A2:A400` (`lokasi_slug`): dropdown dari `lokasi!A2:A50`.
7. `denah!E2:E400` (`arah`): dropdown `utara`, `selatan`, `timur`, `barat`.

Kalau membuat Sheet dari nol, pasang sekali oleh developer untuk mencegah salah ketik dari HP. Baris 1 di setiap tab data juga sebaiknya diproteksi (klik kanan > Protect range) supaya hanya pemilik yang bisa mengubah nama kolom.

## Nama Inggris yang diterima

Website membaca nama Indonesia lebih dulu, lalu menerima nama Inggris sebagai alias. Tetap pakai satu gaya penulisan dalam satu Sheet.

| Bagian         | Nama Indonesia                                                                          | Alias Inggris                                                                           |
| -------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Tab            | `config`, `lokasi`, `kamar`, `denah`                                                    | `config`, `locations`, `rooms`, `floor_plan`                                            |
| Key `config`   | `wa_default`, `alamat_kantor`, `bahasa`, `mata_uang`, `warna_utama`, `warna_aksen`      | `whatsapp`, `office_address`, `main_language`, `currency`, `main_color`, `accent_color` |
| Key `config`   | `judul_utama`, `judul_kamar`, `judul_ketersediaan`, `judul_kontak`, `teks_kontak`       | `headline`, `rooms_heading`, `availability_heading`, `contact_heading`, `contact_text`  |
| Kolom `lokasi` | `nama`, `alamat`, `deskripsi`, `fasilitas`, `nomor_wa`, `foto_urls`, `aktif`            | `name`, `address`, `description`, `facilities`, `whatsapp`, `photo_urls`, `active`      |
| Kolom `kamar`  | `kode`, `lokasi_slug`, `lantai`, `luas_m2`, `tipe`, `harga_bulanan`, `catatan`, `aktif` | `code`, `location_slug`, `floor`, `size_m2`, `type`, `monthly_price`, `notes`, `active` |
| Kolom `denah`  | `lokasi_slug`, `lantai`, `baris`, `sel`, `arah`                                         | `location_slug`, `floor`, `row`, `cells`, `direction`                                   |
| Nilai `status` | `kosong`, `dibooking`, `terisi`                                                         | `available`, `booked`, `occupied`                                                       |
| Nilai `arah`   | `utara`, `selatan`, `timur`, `barat`                                                    | `north`, `south`, `east`, `west`                                                        |
| Penanda `sel`  | `pintu`, `tangga`, `lift`, `lorong`                                                     | `door`, `stairs`, `elevator`, `hallway`, `corridor`                                     |

Akhiran `_en` dan `_id` pada kolom teks dan key teks juga diterima. Kalau tab `lokasi` tidak dikenali, website mencoba membaca tab bahasa Inggris (`locations`, `rooms`, `floor_plan`). Untuk Sheet berbahasa Inggris, pakai ketiga nama tab Inggris bersama-sama.

## Sharing

File > Share > General access > Anyone with the link > Viewer. Tanpa itu website tidak bisa membaca data dan memakai salinan terakhir yang berhasil dibaca.

Jalankan `npm run check:sheet -- <id-atau-link>` sebelum memakai Sheet baru atau setelah mengubah strukturnya. Perintah itu memvalidasi dengan skema yang sama dan mencetak satu baris per masalah.

## Toleransi kesalahan

- Sel yang salah ketik hanya membuat baris itu dilewati, sisanya tetap tampil, dan barisnya disebut di halaman `Perbarui website`.
- `status` yang tidak dikenali atau kosong dianggap `terisi`, supaya kamar tidak salah dijual.
- `tipe` yang kosong dianggap `Standard`.
- Harga boleh ditulis `Rp 1.850.000` atau `1,250,000`, tetap terbaca sebagai angka, tetapi template memakai angka polos tanpa pemisah.
- Kolom yang hilang atau sharing yang dicabut membuat website memakai salinan terakhir yang berhasil dibaca. Kalau belum pernah berhasil, muncul halaman `Ketersediaan kamar sedang tidak bisa ditampilkan`.
- Kegagalan membaca tab `kamar` karena jaringan atau HTTP dianggap gangguan, bukan kamar kosong: website tetap memakai salinan terakhir. Tab `kamar` yang memang tidak ada atau kosong berarti lokasi belum punya kamar.
