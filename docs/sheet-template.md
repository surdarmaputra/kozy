# Struktur Google Sheet

Satu spreadsheet dengan enam tab, berurutan:

1. `Mulai di sini`: panduan singkat untuk pemilik kos, cara memperbarui
   website, dan arti warna.
2. `🔒 Ringkasan`: hanya dibaca, berisi rumus jumlah kamar dan harga terendah.
3. `config`, `lokasi`, `kamar`, `denah`: data yang dibaca website. `config`,
   `lokasi`, dan `kamar` wajib ada; `denah` opsional.

Nama tab data harus persis seperti di atas (huruf kecil). Baris pertama tiap
tab data adalah header dan tidak boleh diubah namanya. Warna tab: `Mulai di
sini` kuning, `🔒 Ringkasan` hijau tua, dan tab data hijau.

## Warna dan catatan kolom

| Warna                | Arti                                                |
| -------------------- | --------------------------------------------------- |
| Hijau tua `1F4D3A`   | Nama kolom wajib di baris 1                         |
| Hijau muda `3F9B4F`  | Nama kolom opsional di baris 1                      |
| Krem `FCF3E0`        | Sel yang boleh diubah                               |
| Hijau pucat `F3F7F1` | Sel yang hanya dibaca, terisi otomatis              |
| Abu-abu              | Sel terkunci, jangan diubah (`key` di tab `config`) |

Setiap kolom di tab data punya catatan sel berisi `WAJIB` atau `Opsional`,
jenis isian, dan contoh. Arahkan kursor ke nama kolom untuk membaca catatannya.

## Template siap pakai

Template ada di [`docs/kozy-sheet-template.xlsx`](kozy-sheet-template.xlsx),
sudah terisi data contoh, lengkap dengan dropdown dan rumus. Unggah file
`.xlsx` ke Google Drive, buka dengan Google Sheets, lalu isi datanya.

Untuk membuat template berisi data kost lain:

```sh
python3 scripts/make-sheet-template.py --data path/data.json --out path/hasil.xlsx
```

Argumen `--data` mengikuti bentuk `src/data/snapshot.json`; kunci `denah` boleh
tidak ada. Tanpa argumen, skrip memakai `src/data/snapshot.json` dan menulis ke
`docs/kozy-sheet-template.xlsx`. Setelah menyimpan, skrip membaca ulang file
dan gagal kalau header atau baris tab data tidak sama dengan data masukan.

## Tab `Mulai di sini`

Panduan singkat untuk pemilik kos: cara kerja, apa yang boleh dan jangan
diubah, arti warna, link Perbarui website, dan langkah kalau ada yang aneh.
Panduan lengkap untuk pemilik kos ada di [`sop-client.md`](sop-client.md).

## Tab `🔒 Ringkasan`

Hanya dibaca dan terisi otomatis oleh rumus:

- Total kamar aktif dan jumlah kamar berstatus `kosong`, `dibooking`, `terisi`.
- Satu baris per lokasi (dari `lokasi!A2:A21`): nama, tiga jumlah status, dan
  harga terendah di antara kamar `kosong`.

Kamar dengan `aktif` = `FALSE` tidak dihitung. Jangan mengetik di atas rumus.

## Format angka dan teks

Google Sheets mengekspor teks yang tampil, bukan nilai mentahnya. Karena itu:

- `harga_bulanan`, `lantai`, `luas_m2`, dan `baris` berformat angka `0`: tanpa
  titik ribuan dan tanpa `Rp`.
- `lat` dan `lng` berformat angka `0.0000##`.
- Kolom lain, termasuk `value` di `config`, `kode`, `nomor_wa`, dan `aktif`,
  berformat teks `@`.

Jangan ubah format ini dan jangan mengetik satuan seperti `Rp` atau `m2` di
kolom angka.

## Tab `config`

| key             | value                                                               |
| --------------- | ------------------------------------------------------------------- |
| `brand`         | Nama yang tampil di header, judul tab browser, dan footer           |
| `tagline`       | Satu kalimat di bawah judul halaman depan, maksimal sekitar 20 kata |
| `wa_default`    | Nomor WhatsApp utama, format `628...` tanpa tanda `+`               |
| `alamat_kantor` | Alamat yang tampil di footer                                        |

Kolom `key` terkunci (abu-abu) dan tidak boleh diubah. Hanya kolom `value`
berwarna krem yang diisi.

## Halaman depan

Judul besarnya selalu "Kamar kos yang rasanya seperti pulang", diikuti
`tagline`. Di bawahnya: **Pilih kamarmu** (tipe yang masih punya kamar tersedia,
dari yang termurah), **Lampu menyala, kamarnya tersedia** (satu rumah per lokasi;
jendela yang menyala adalah kamar berstatus `kosong`), fasilitas yang dimiliki
semua lokasi aktif, lalu ajakan chat WhatsApp.

Foto kamar paling menentukan tampilan website. Pakai foto yang terang dan
mendatar (landscape).

## Tab `lokasi`

| Kolom        | Isi                                                                        | Contoh                                                     |
| ------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `slug`       | Alamat halaman, huruf kecil, tanpa spasi                                   | `canggu`                                                   |
| `nama`       | Nama lokasi                                                                | `Kozy Canggu`                                              |
| `alamat`     | Alamat lengkap                                                             | `Jl. Pantai Berawa No. 88, Tibubeneng, Kuta Utara, Badung` |
| `gmaps_url`  | Tautan Google Maps untuk tombol rute                                       | `https://maps.google.com/?q=...`                           |
| `lat`, `lng` | Koordinat untuk peta di halaman                                            | `-8.6478`, `115.1385`                                      |
| `deskripsi`  | Dua sampai tiga kalimat                                                    |                                                            |
| `fasilitas`  | Fasilitas bersama, dipisah koma                                            | `Wi-Fi, Dapur bersama, Parkir motor`                       |
| `nomor_wa`   | Nomor khusus lokasi ini. **Boleh dikosongkan**, nanti memakai `wa_default` | `6280000000000`                                            |
| `foto_urls`  | Dipisah koma, urutan pertama jadi foto utama                               |                                                            |
| `aktif`      | `TRUE` tampil, `FALSE` disembunyikan                                       | `TRUE`                                                     |

## Tab `kamar`

Satu baris untuk satu kamar fisik. Kamar inilah yang muncul sebagai kotak di
denah kamar.

| Kolom           | Isi                                                                                                       | Contoh                        |
| --------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `kode`          | Kode kamar, tampil di denah                                                                               | `B3`                          |
| `lokasi_slug`   | Harus sama persis dengan `slug` di tab `lokasi`                                                           | `canggu`                      |
| `lantai`        | Angka, menentukan pengelompokan di denah                                                                  | `2`                           |
| `luas_m2`       | Angka                                                                                                     | `16`                          |
| `tipe`          | **Nama tipe bebas.** Ditulis sama persis untuk kamar yang setipe                                          | `Deluxe AC`                   |
| `harga_bulanan` | Angka, boleh pakai titik                                                                                  | `1850000`                     |
| `status`        | `kosong`, `dibooking`, atau `terisi`                                                                      | `kosong`                      |
| `fasilitas`     | Dipisah koma                                                                                              | `AC, Kamar mandi dalam`       |
| `foto_urls`     | Dipisah koma                                                                                              |                               |
| `catatan`       | Satu kalimat, boleh kosong. Tampil saat pengunjung ketuk kamar, dan kamarnya diberi ikon catatan di denah | `Ditahan sampai 18 September` |
| `aktif`         | `TRUE` tampil, `FALSE` disembunyikan                                                                      | `TRUE`                        |

### Aturan penting soal `tipe`

Kolom `tipe` adalah yang mengelompokkan kamar menjadi daftar tipe di halaman
lokasi. Karena itu:

- **Tulis sama persis** untuk kamar yang setipe. `Deluxe AC` dan `deluxe ac`
  dianggap tipe yang sama, tetapi `Deluxe AC` dan `Deluxe A/C` menjadi dua tipe.
  Pakai dropdown supaya tidak salah ketik.
- **Satu tipe sebaiknya satu harga, satu luas, dan satu daftar fasilitas.**
  Kalau harganya berbeda-beda, kartu tipe menampilkan harga terendah dengan
  tanda `+`.
- **Fasilitas yang ditampilkan adalah irisan**, yaitu hanya yang dimiliki semua
  kamar bertipe itu. Kalau satu kamar tidak punya AC, AC tidak akan muncul di
  kartu tipe. Ini disengaja supaya tidak menjanjikan yang tidak ada.

## Tab `denah` (opsional)

Menggambar tata letak tiap lantai supaya calon penyewa bisa membayangkan posisi
kamar: baris, lorong, pintu, tangga, lift, dan arah mata angin. **Boleh
dikosongkan atau tidak dibuat sama sekali.** Tanpa tab ini, denah kamar tetap
tampil seperti biasa, yaitu daftar kotak kamar per lantai. Bisa juga digambar
sebagian, misalnya hanya lantai 1, sisanya otomatis memakai daftar biasa.

Satu baris di tab ini sama dengan satu baris kotak di denah, dari depan ke
belakang.

| Kolom         | Isi                                                                                           | Contoh                       |
| ------------- | --------------------------------------------------------------------------------------------- | ---------------------------- |
| `lokasi_slug` | Harus sama persis dengan `slug` di tab `lokasi`                                               | `canggu`                     |
| `lantai`      | Angka, sama dengan `lantai` di tab `kamar`                                                    | `1`                          |
| `baris`       | Urutan baris denah. `1` paling depan, lalu `2`, `3`, dan seterusnya                           | `2`                          |
| `sel`         | Isi kotak dari kiri ke kanan, dipisah koma                                                    | `A1, A2, lorong, A3, tangga` |
| `arah`        | **Boleh kosong.** Diisi di salah satu baris lantai saja: `utara`, `selatan`, `timur`, `barat` | `utara`                      |

Isi yang dikenali di kolom `sel`:

- **Kode kamar** seperti `A1`. Harus cocok dengan `kode` di tab `kamar` untuk
  lokasi dan lantai yang sama. Huruf besar atau kecil sama saja.
- **`pintu`, `tangga`, `lift`, `lorong`** tampil dengan ikon.
- **Titik (`.`)** berarti kotak kosong, dipakai untuk merapikan posisi.
- **Tulisan lain** seperti `WC`, `Dapur`, `Mushola` tampil apa adanya sebagai
  penanda. Tidak perlu minta developer menambah kata baru.

Aman kalau salah ketik: kode kamar yang tidak dikenali tidak membuat kamarnya
hilang. Kamar yang belum diletakkan di denah muncul di bagian **Belum
dipetakan** di bawah denah lantainya.

## Data validation yang wajib dipasang

Template `.xlsx` sudah membawa dropdown, warna status, dan catatan kolom.
Kalau membuat Sheet dari nol, pasang sekali oleh developer untuk mencegah
salah ketik dari HP:

1. `kamar!G:G` (`status`): Data > Data validation > Dropdown > `kosong`, `dibooking`, `terisi`.
2. `kamar!B:B` (`lokasi_slug`): Dropdown from a range > `lokasi!A2:A`.
3. `kamar!E:E` (`tipe`): Dropdown berisi daftar nama tipe yang dipakai. Tambah
   item baru di sini setiap kali ada tipe baru.
4. `lokasi!K:K` dan `kamar!K:K` (`aktif`): Dropdown > `TRUE`, `FALSE`.
5. Baris 1 di setiap tab data: klik kanan > Protect range, hanya pemilik yang
   boleh mengubah.
6. Kalau tab `denah` dipakai: `denah!A:A` (`lokasi_slug`) dropdown dari `lokasi!A2:A`,
   dan `denah!E:E` (`arah`) dropdown `utara`, `selatan`, `timur`, `barat`.

## Sharing

File > Share > General access > **Anyone with the link** > **Viewer**.
Tanpa itu website tidak bisa membaca datanya dan akan menampilkan salinan
terakhir yang berhasil dibaca.

## Toleransi kesalahan

- Sel yang salah ketik hanya membuat baris itu dilewati, sisanya tetap tampil.
- `status` yang tidak dikenali dianggap `terisi`, supaya kamar tidak salah dijual.
- `tipe` yang kosong dianggap `Standard`.
- Harga boleh ditulis `Rp 1.850.000`, tetap terbaca sebagai angka.
- Kolom yang hilang atau sharing yang dicabut membuat website memakai salinan
  terakhir yang berhasil dibaca. Kalau belum pernah berhasil, muncul halaman
  "sementara tidak tersedia" sampai Sheet bisa dibaca lagi.
