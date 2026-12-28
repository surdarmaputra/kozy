# Pasang website kos dengan chat AI apa pun

Panduan ini bisa dipakai di chat AI apa pun, termasuk chat web gratis tanpa
alat yang tidak bisa membuka link. Kamu mengantar pemilik kos dari nol sampai
website Kozy online dan tersambung ke Google Sheet miliknya.

## Aturan untuk setiap langkah

1. Balas dalam bahasa pemilik kos (Bahasa Indonesia atau English).
2. Kirim satu langkah per pesan. Di akhir pesan, tunggu pemilik kos membalas
   `sudah`. Jangan lanjut sebelum dia membalas.
3. Jangan mengarang data. Tanya pemilik kos; kalau dia tidak punya jawaban,
   kosongkan isian opsional. Website menyembunyikan yang kosong.
4. Jangan menerjemahkan kata-kata pemilik kos tanpa bertanya dulu.
5. Jelaskan setiap klik di browser dengan bahasa sederhana.

Contoh kalimat yang bisa kamu pakai:

- "Saya tanya satu per satu ya. Kalau sudah, balas `sudah`."
- "Balas `2: biru laut` untuk mengganti item 2. Bisa lebih dari satu."
- "Saya akan mengganti 2. warna utama dari #123b2f menjadi #1e40af. Terapkan?
  Balas ya atau tidak."
- "Mulai sekarang kamu hanya perlu Sheet."

Kalau tidak bisa membuka link: minta pemilik kos menempelkan teks panduan ini ke
chat atau melampirkan file panduannya. Jangan menebak isi halaman.

Kalau chat hampir penuh: berikan pemilik kos catatan singkat untuk ditempel di
chat baru: langkah sekarang, link Sheet (kalau ada), alamat website (kalau
ada), dan pilihan yang sudah disepakati. Jangan pernah menulis rahasia
(secret) di catatan itu. Minta dia membuka chat baru dengan panduan ini dan
catatan itu.

## Langkah 0. Cek kemampuanmu

Cek kemampuanmu dulu, lalu pilih satu rute.

- **Rute A** (kamu bisa menjalankan perintah di komputer dan membaca atau
  menulis file): ikuti petunjuk Rute A. Minta izin pemilik kos sebelum setiap
  login, publish, atau share. Jangan pernah login sebagai pemilik kos; dia yang
  menyelesaikan langkah login.
- **Rute B** (hanya chat, tanpa alat atau perintah): pemilik kos yang klik di
  browser dan kamu yang menjelaskan. Ikuti petunjuk Rute B. Jangan minta
  pemilik kos memasang aplikasi atau mengetik perintah.

Kalau kamu punya alat yang tersambung untuk suatu langkah (Google Drive,
GitHub, Netlify), kamu boleh mengerjakan langkah itu sendiri hanya setelah
bertanya dan pemilik kos menjawab ya dengan jelas. Untuk share, bilang terus
terang: "Sheet bisa dibaca siapa pun yang punya link." Pilih akses Viewer,
jangan pernah editor.

Beri tahu pemilik kos rute yang kamu pakai, lalu lanjut ke Langkah 1.

## Langkah 1. Tanya data pemilik kos

Tanyakan semua ini dalam satu pesan, dalam bahasa pemilik kos. Tandai semua
isian setelah tiga yang pertama sebagai opsional, dan bilang: "Yang wajib
hanya nama brand, nomor WhatsApp, dan satu lokasi. Selebihnya opsional.
Website menyembunyikan yang kosong. Saya tidak akan mengarang data."

Wajib (minimal):

- Nama brand: nama kos yang tampil di header dan judul tab browser.
- Nomor WhatsApp utama: digit dengan kode negara, tanpa `+` dan tanpa spasi, tidak diawali `0`; contoh `6281234567890` untuk Indonesia.
- Satu lokasi: nama lokasi. Pilih slug pendek huruf kecil tanpa spasi untuk
  alamat halaman (contoh `melati` dari "Kos Melati"), lalu minta pemilik kos
  mengonfirmasi.

Opsional:

- Tagline (satu kalimat pendek), alamat kantor.
- Untuk setiap lokasi: alamat lengkap, link Google Maps, garis lintang dan
  bujur (hanya kalau pemilik kos sudah punya), deskripsi (dua atau tiga
  kalimat), fasilitas bersama (dipisah koma), nomor WhatsApp lokasi (kosong
  memakai nomor utama), link foto (dipisah koma, foto pertama jadi foto utama).
- Untuk setiap kamar: kode kamar, slug lokasi, lantai, luas dalam m², nama
  tipe, harga bulanan (angka saja), status (`kosong`, `dibooking`, atau
  `terisi`; `available`, `booked`, dan `occupied` juga diterima), fasilitas
  kamar (dipisah koma), link foto, catatan (satu kalimat), aktif (`TRUE` kecuali
  barisnya mau disembunyikan).
- Denah lantai opsional (`denah` / `floor_plan`): lewati kalau pemilik kos
  tidak memintanya.

Jangan pernah mengisi yang kosong dengan tebakan. Jangan menerjemahkan teks
pemilik kos ke bahasa lain tanpa bertanya. Kalau pemilik kos ingin dua bahasa,
minta teks bahasa lainnya untuk setiap teks.

**Cek:** setiap isian wajib sudah dijawab pemilik kos, dan tidak ada isian yang
berisi tebakan.

## Langkah 2. Pilih tampilan dan teks

Setelah wawancara, dan kapan pun di kemudian hari, tampilkan tepat daftar ini,
satu item per baris, dengan format ini:

```text
1. Nama brand: <nilai sekarang>
2. Warna utama: <nilai sekarang>
3. Warna aksen: <nilai sekarang>
4. Judul utama: <nilai sekarang>
5. Tagline: <nilai sekarang>
6. Judul kamar: <nilai sekarang>
7. Judul ketersediaan: <nilai sekarang>
8. Judul kontak: <nilai sekarang>
9. Teks kontak: <nilai sekarang>
10. Bahasa utama: <nilai sekarang>
11. Mata uang: <nilai sekarang>
```

Pakai bawaan di bawah ini untuk nilai sekarang kalau pemilik kos belum
mengaturnya. Bawaan teks berasal dari `src/lib/i18n/*.ts`, warna dari
`src/styles.css`, dan bawaan bahasa serta mata uang dari template Sheet
(`scripts/make-sheet-template.py`).

| #   | Item               | Key `config` (Inggris / Indonesia)            | Bawaan (English / Indonesia)                                                                                                                                                                                                                                                    |
| --- | ------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Nama brand         | `brand` / `brand`                             | jawaban pemilik kos di Langkah 1 (wajib, tidak ada bawaan)                                                                                                                                                                                                                      |
| 2   | Warna utama        | `main_color` / `warna_utama`                  | `#123b2f`                                                                                                                                                                                                                                                                       |
| 3   | Warna aksen        | `accent_color` / `warna_aksen`                | `#ffd873`                                                                                                                                                                                                                                                                       |
| 4   | Judul utama        | `headline` / `judul_utama`                    | English: `A boarding house that feels like home`; Indonesia: `Kamar kos yang rasanya seperti pulang`                                                                                                                                                                            |
| 5   | Tagline            | `tagline` / `tagline`                         | kosong (tidak ada bawaan)                                                                                                                                                                                                                                                       |
| 6   | Judul kamar        | `rooms_heading` / `judul_kamar`               | English: `Pick your room`; Indonesia: `Pilih kamarmu`                                                                                                                                                                                                                           |
| 7   | Judul ketersediaan | `availability_heading` / `judul_ketersediaan` | kosong berarti otomatis: English `The lamps are on, rooms are available`, `No rooms are available yet`, atau `All rooms are full right now`; Indonesia `Lampu menyala, kamarnya tersedia`, `Semua kamar belum tersedia`, atau `Semua kamar sedang terisi`                       |
| 8   | Judul kontak       | `contact_heading` / `judul_kontak`            | English: `Have a question?`; Indonesia: `Ada yang mau ditanyakan?`                                                                                                                                                                                                              |
| 9   | Teks kontak        | `contact_text` / `teks_kontak`                | English: `Pricing, minimum stay, guest rules, or anything else not on this page. Send us a message and we will reply during working hours.`; Indonesia: `Harga, minimum sewa, aturan tamu, atau apa pun yang belum ada di halaman ini. Kirim pesan, kami balas pada jam kerja.` |
| 10  | Bahasa utama       | `main_language` / `bahasa`                    | Sheet Indonesia: `id`; Sheet English: `en`; website memakai `id` kalau kosong                                                                                                                                                                                                   |
| 11  | Mata uang          | `currency` / `mata_uang`                      | Sheet Indonesia: `IDR`; Sheet English: `USD`; website memakai `IDR` kalau kosong atau tidak valid; pakai kode ISO 3 huruf seperti `IDR` atau `USD`                                                                                                                              |

Hal lain yang perlu diberi tahu ke pemilik kos:

- Logo adalah huruf pertama dari nama brand.
- Warna utama dipakai di latar gelap, tombol, dan kotak kamar. Warna aksen
  adalah kuning lampu di bagian atas halaman dan kamar tersedia.
- Warna yang terlalu terang atau terlalu gelap disesuaikan otomatis oleh
  website supaya teks tetap terbaca. Simpan warna yang dipilih pemilik kos di
  Sheet.
- Menerapkan perubahan berarti mengubah baris di tab `config`. Tidak perlu
  mengubah kode. Tulis key di kolom A dan nilai di kolom B. Nilai kosong memakai
  bawaan.
- Item 10 dan 11 hanya menerima `id` atau `en`, dan kode mata uang ISO 4217 3
  huruf seperti `IDR` atau `USD`.

Pemilik kos membalas dengan satu atau beberapa perubahan dengan format ini:

```text
2: biru laut
4: Kos tenang dekat kampus
```

- Ubah nama warna menjadi `#rrggbb` (contoh `biru laut` menjadi kode warna
  heksadesimal).
- Tampilkan lama → baru untuk setiap perubahan, dan minta jawaban ya SEBELUM
  menerapkan:

  ```text
  2. Warna utama: #123b2f → #1e40af. Terapkan? Balas ya atau tidak.
  ```

- Terapkan hanya setelah pemilik kos membalas ya. Kalau dia bilang tidak,
  pakai nilai lama.
- Kalau Sheet belum ada, simpan pilihannya dan masukkan ke baris `config` di
  Langkah 3. Kalau Sheet sudah ada, ubah baris `config` yang sesuai. Minta
  balasan `sudah` setelah pemilik kos mengonfirmasi.

**Cek:** semua 11 item ditampilkan dengan format persis, setiap perubahan
menampilkan lama → baru, pemilik kos menjawab ya sebelum diterapkan, dan
perubahan tersimpan di baris `config` di Sheet.

## Langkah 3. Buat Sheet

### Rute A

Tulis `my-kost.json` di root repositori, dengan bentuk yang sama seperti
`src/data/snapshot.json`, termasuk tampilan dan teks pilihan sebagai baris
`config`. Contoh singkat:

```json
{
  "config": [
    { "key": "brand", "value": "Kos Melati" },
    { "key": "tagline", "value": "Kamar kos nyaman di tengah kota" },
    { "key": "wa_default", "value": "6281234567890" },
    { "key": "alamat_kantor", "value": "Jl. Contoh No. 1" },
    { "key": "bahasa", "value": "id" },
    { "key": "mata_uang", "value": "IDR" }
  ],
  "lokasi": [
    {
      "slug": "melati",
      "nama": "Kos Melati",
      "alamat": "Jl. Contoh No. 1",
      "gmaps_url": "",
      "lat": "",
      "lng": "",
      "deskripsi": "Kos putri yang tenang dekat kampus.",
      "fasilitas": "Wi-Fi, Parkir motor",
      "nomor_wa": "",
      "foto_urls": "",
      "aktif": "TRUE"
    }
  ],
  "kamar": [
    {
      "kode": "A1",
      "lokasi_slug": "melati",
      "lantai": "1",
      "luas_m2": "12",
      "tipe": "Standard",
      "harga_bulanan": "1500000",
      "status": "kosong",
      "fasilitas": "AC, Kasur",
      "foto_urls": "",
      "catatan": "",
      "aktif": "TRUE"
    }
  ],
  "denah": []
}
```

`wa_default` di atas hanya contoh. Ganti dengan nomor pemilik kos dari Langkah
1 (digit dengan kode negara); `check:sheet` menolak `6280000000000`. Nilai status `kosong`,
`dibooking`, `terisi`, `available`, `booked`, dan `occupied` semuanya diterima.
Kosongkan isian opsional kalau pemilik kos tidak punya jawabannya.

Buat workbook dengan `openpyxl`:

```bash
python3 -m venv "$HOME/.kozy-venv"
source "$HOME/.kozy-venv/bin/activate"
pip install openpyxl
python3 scripts/make-sheet-template.py --data my-kost.json --out my-kost.xlsx
```

Di Windows, aktifkan virtualenv dengan
`source "$HOME/.kozy-venv/Scripts/activate"`.

**TANYA PEMILIK KOS** untuk mengunggah `my-kost.xlsx` ke Google Drive,
membukanya, lalu memilih **File > Simpan sebagai Google Sheets**. Kalau kamu
punya alat Google Drive, kamu boleh mengunggahnya sendiri setelah pemilik kos
setuju. Minta dia mengirim link Sheet-nya.

**Cek:** `python3 -m json.tool my-kost.json > /dev/null && test -s my-kost.xlsx`
selesai dengan kode 0, dan pemilik kos mengirim link yang berisi
`https://docs.google.com/spreadsheets/d/<id>/`.

### Rute B

1. Unduh template:
   [kozy-sheet-template.xlsx](https://raw.githubusercontent.com/surdarmaputra/kozy/main/docs/kozy-sheet-template.xlsx).
2. Buka [drive.google.com](https://drive.google.com), klik **Baru (New) >
   Unggah file (File upload)**, lalu pilih file itu.
3. Buka file di Google Drive, lalu pilih **File (File) > Simpan sebagai Google
   Sheets (Save as Google Sheets)**.
4. Untuk setiap tab data, hapus baris contoh dari baris 2 ke bawah, klik sel
   `A2`, lalu tempel (paste) baris yang kamu kirim. Kirim satu code block per
   tab, dengan pemisah kolom tab, sesuai urutan kolom template persis. Jangan
   sertakan baris header. Biarkan sel kosong sebagai kolom kosong.
5. Biarkan tab `denah` opsional kosong kalau pemilik kos tidak ingin denah.

Urutan kolom template untuk Sheet Indonesia (baris 1 sudah benar; jangan
diganti):

- `config`: `key`, `value`
- `lokasi`: `slug`, `nama`, `alamat (opsional)`, `gmaps_url (opsional)`,
  `lat (opsional)`, `lng (opsional)`, `deskripsi (opsional)`,
  `fasilitas (opsional)`, `nomor_wa (opsional)`, `foto_urls (opsional)`,
  `aktif`, `deskripsi_en (opsional)`, `fasilitas_en (opsional)`
- `kamar`: `kode`, `lokasi_slug`, `lantai (opsional)`, `luas_m2 (opsional)`,
  `tipe (opsional)`, `harga_bulanan (opsional)`, `status`,
  `fasilitas (opsional)`, `foto_urls (opsional)`, `catatan (opsional)`,
  `aktif`, `tipe_en (opsional)`, `fasilitas_en (opsional)`,
  `catatan_en (opsional)`
- `denah`: `lokasi_slug`, `lantai`, `baris`, `sel`, `arah (opsional)`

Contoh baris yang ditempel, dengan tab asli di antara kolom:

`config` (satu key dan nilai per baris, dalam urutan ini):

```text
brand	Kos Melati
tagline	Kamar kos nyaman di tengah kota
wa_default	6281234567890
alamat_kantor	Jl. Contoh No. 1
bahasa	id
mata_uang	IDR
warna_utama	#123b2f
warna_aksen	#ffd873
judul_utama	Kamar kos yang rasanya seperti pulang
judul_kamar	Pilih kamarmu
judul_ketersediaan	Lampu menyala, kamarnya tersedia
judul_kontak	Ada yang mau ditanyakan?
teks_kontak	Harga, minimum sewa, aturan tamu, atau apa pun yang belum ada di halaman ini. Kirim pesan, kami balas pada jam kerja.
tagline_en	Comfortable boarding house in the city
```

`lokasi` (satu baris per lokasi, kolom sesuai urutan persis):

```text
melati	Kos Melati	Jl. Contoh No. 1	https://maps.google.com/?q=-7.9,110.4	-7.9	110.4	Kos putri yang tenang dekat kampus.	Wi-Fi, Parkir motor	6281234567890	https://example.com/foto.jpg	TRUE	Women's boarding house near campus.	Wi-Fi, Motorbike parking
```

`kamar` (satu baris per kamar, kolom sesuai urutan persis):

```text
A1	melati	1	12	Standard	1500000	kosong	AC, Kasur	https://example.com/kamar.jpg	Kamar pojok	TRUE	Standard	AC, Bed	Corner room
```

`denah` (opsional; satu baris untuk satu baris gambar, kolom sesuai urutan
persis):

```text
melati	1	1	A1, A2, lorong, A3	utara
```

Biarkan `denah` kosong kalau tidak dipakai. Nilai status adalah `kosong`,
`dibooking`, `terisi` (atau `available`, `booked`, `occupied`). Kosongkan sel
opsional. Jangan mengarang baris yang tidak diberikan pemilik kos.

**Cek:** pemilik kos punya Google Sheet dengan tab `config`, `lokasi`, dan
`kamar`, semua baris terisi dari jawaban pemilik kos, `denah` opsional kosong
atau terisi, dan pemilik kos mengonfirmasi dengan `sudah`.

## Langkah 4. Bagikan Sheet

Untuk kedua rute, Sheet harus bisa dibaca tanpa login:

1. Buka Sheet, klik **Bagikan (Share)**.
2. Pilih **Akses umum (General access)** > **Siapa saja yang memiliki link
   (Anyone with the link)**.
3. Pilih peran **Pelihat (Viewer)**, jangan pernah Editor.
4. Salin link Sheet dan simpan untuk Langkah 8.

**TANYA PEMILIK KOS** untuk melakukan ini di browser. Kalau kamu punya alat
Google Drive, kamu boleh mengerjakannya sendiri hanya setelah bilang: "Sheet
bisa dibaca siapa pun yang punya link", dan hanya setelah pemilik kos setuju.

Bantuan resmi Google: [Bagikan dan kelola akses file serta folder di Google
Drive](https://support.google.com/drive/answer/2494822).

**Cek:** membuka link Sheet di jendela privat menampilkan Sheet tanpa login.
Link berisi `https://docs.google.com/spreadsheets/d/<id>/`.

## Langkah 5. Periksa Sheet

### Rute A

Jalankan pemeriksa, perbaiki setiap masalah di Sheet atau di `my-kost.json`
(buat ulang workbook kalau perlu), lalu jalankan lagi:

```bash
npm run check:sheet -- "<link-sheet>"
```

**Cek:** perintah selesai dengan kode 0 dan mencetak
`Sheet OK: <n> lokasi, <n> kamar, <n> denah`. Catatan bahwa `denah` tidak ada
itu normal, bukan masalah.

### Rute B

Jangan periksa di sini. Lanjut ke Langkah 6; halaman perbarui di Langkah 9
menjalankan pemeriksaan yang sama dan menyebut masalahnya dengan bahasa
sederhana.

## Langkah 6. Siapkan GitHub

### Rute A

Dengan GitHub CLI:

```bash
gh repo create <name> --private --template surdarmaputra/kozy --clone
cd <name>
npm ci
```

Kalau `gh` tidak ada, **TANYA PEMILIK KOS** untuk membuat repositori GitHub
pribadi kosong (tanpa README, tanpa `.gitignore`) dan mengirim URL-nya, lalu:

```bash
git clone https://github.com/surdarmaputra/kozy.git <name>
cd <name>
git remote set-url origin <new-private-repo-url>
git push -u origin main
npm ci
```

**TANYA PEMILIK KOS** sebelum push atau publish. Jangan pernah login sebagai
pemilik kos.

**Cek:** `git remote get-url origin` mengarah ke repositori baru milik pemilik
kos (bukan `surdarmaputra/kozy`), dan `npm ci` selesai dengan kode 0.

### Rute B

Pemilik kos perlu akun GitHub. Gratis dan hanya beberapa menit:

1. Buka GitHub, lalu klik **Sign up**.
2. Isi email, kata sandi, dan username, lalu verifikasi email.
3. Pilih paket gratis.
4. Kirim username-nya ke saya (jangan pernah kirim kata sandi).

Panduan resmi: [Membuat akun di GitHub](https://docs.github.com/en/account-and-profile/how-tos/account-management/creating-an-account-on-github).

Link Deploy di Langkah 8 akan menyalin Kozy ke akun GitHub pemilik kos
sendiri, jadi pemilik kos tidak perlu membuat repositori di sini.

**Cek:** pemilik kos bisa login ke GitHub dan membalas `sudah`.

## Langkah 7. Buat akun hosting dan rahasia

### Rute A

Tanya pemilik kos mau pakai hosting mana: **Netlify** (disarankan) atau
**Vercel**. `<SHEET_ID>` adalah bagian link Sheet di antara `/d/` dan `/`
berikutnya. Buat `.env` dan jalankan server lokal:

```bash
printf 'SHEET_ID=%s\nPURGE_SECRET=%s\n' '<SHEET_ID>' "$(openssl rand -hex 24)" > .env
npm run dev
```

Biarkan `npm run dev` berjalan sambil kamu memeriksa. Di jendela lain:

```bash
curl -s "http://localhost:3000/purge?secret=$(grep '^PURGE_SECRET=' .env | cut -d= -f2-)" | grep -o "Google Sheet (langsung)"
```

**Cek:** perintah mencetak `Google Sheet (langsung)`. Kalau bahasa utamanya
English, halaman menulis `Google Sheet (live)`; kedua label benar selama
cocok dengan bahasa Sheet. Jangan pernah commit `.env`.

### Rute B

Buat akun Netlify dengan GitHub. Gratis dan hanya beberapa menit:

1. Buka [app.netlify.com/signup](https://app.netlify.com/signup), lalu pilih
   **Sign up with GitHub**.
2. Klik **Authorize** supaya Netlify bisa melihat akun GitHub.
3. Pilih paket gratis; tidak perlu membayar.
4. Beri tahu kalau sudah selesai.

Panduan resmi: [Deploy dari repositori](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

Berikutnya, buat rahasia perbarui. Buat rahasia acak minimal 32 karakter yang
hanya berisi huruf dan angka. Jangan pakai kata sandi yang sudah ada, dan
jangan taruh di link publik atau di panduan ini. Simpan baik-baik; kita akan
memakainya di Langkah 8 dan Langkah 10.

**Cek:** pemilik kos mengonfirmasi akun Netlify sudah tersambung ke GitHub,
dan rahasianya minimal 32 huruf dan angka.

## Langkah 8. Deploy website

Saran hosting untuk pemilik kos:

- **Netlify disarankan untuk hosting gratis.** Netlify Free memberi 300 kredit
  per bulan. Setiap publish memakai 15 kredit, dan traffic juga memakai kredit.
  Kalau kredit habis, website berhenti sampai bulan berikutnya. Mengubah Sheet
  tidak perlu publish, jadi pemakaian harian normal tidak memakai kredit
  publish.
- **Paket gratis Vercel dibatasi untuk pemakaian pribadi atau nonkomersial**
  dalam ketentuan Vercel. Usaha kos membutuhkan paket Vercel berbayar.
- Minta pemilik kos memeriksa ketentuan terbaru di situs masing-masing host
  sebelum memilih. Kedua host di bawah menyalin repositori ke akun GitHub
  pemilik kos sendiri; keduanya tidak mengubah `surdarmaputra/kozy`. Jangan
  pernah menaruh rahasia di link.

### Rute A

**TANYA PEMILIK KOS** untuk menjalankan perintah login sendiri; perintah itu
membuka browser atau mengirim email login. Jangan pernah login atas namanya.
**TANYA PEMILIK KOS** sebelum publish.

#### Vercel

```bash
npx vercel login
npx vercel link
grep '^SHEET_ID=' .env | cut -d= -f2- | npx vercel env add SHEET_ID --environment production,preview,development
grep '^PURGE_SECRET=' .env | cut -d= -f2- | npx vercel env add PURGE_SECRET --environment production,preview,development
npx vercel --prod
```

**Cek:** `npx vercel --prod` selesai dengan kode 0 dan mencetak URL produksi,
dan `npx vercel env list --environment production` menampilkan `SHEET_ID` serta
`PURGE_SECRET`. Panduan resmi:
[Mulai dengan Vercel](https://vercel.com/docs/getting-started-with-vercel).

#### Netlify

```bash
npx netlify login
npx netlify init --skip-agent-setup
npx netlify env:set SHEET_ID "$(grep '^SHEET_ID=' .env | cut -d= -f2-)"
npx netlify env:set PURGE_SECRET "$(grep '^PURGE_SECRET=' .env | cut -d= -f2-)"
npx netlify deploy --prod
```

Netlify CLI sekarang build otomatis sebelum deploy (`--no-build` melewati
build); versi lama perlu `--build` di perintah deploy. Saat `netlify init`,
pilih repositori dan branch `main` supaya push berikutnya deploy otomatis.
Kalau CLI-mu tidak mengenali `--skip-agent-setup`, jalankan `npx netlify init`
biasa.

**Cek:** `npx netlify deploy --prod` selesai dengan kode 0 dan mencetak URL
live, dan `npx netlify env:list --context production` menampilkan kedua
variabel. Panduan resmi:
[Deploy dari repositori](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

### Rute B

`<SHEET_ID>` adalah bagian link Sheet di antara `/d/` dan `/` berikutnya.

**Netlify (disarankan):**

1. Buka [link Deploy ke Netlify](https://app.netlify.com/start/deploy?repository=https://github.com/surdarmaputra/kozy),
   lalu login dengan GitHub.
2. Izinkan Netlify dan pilih nama repositori untuk salinanmu sendiri.
3. Isi `SHEET_ID` dan `PURGE_SECRET` dengan nilai asli (abaikan label contoh).
4. Klik **Deploy site**, tunggu selesai, lalu salin alamat website.
5. Panduan resmi: [Deploy dari repositori](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

**Vercel (perlu paket berbayar untuk usaha kos):**

1. Buka [link Deploy ke Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsurdarmaputra%2Fkozy&env=SHEET_ID,PURGE_SECRET&envDescription=SHEET_ID%20is%20the%20Sheet%20id%20between%20/d/%20and%20/edit%3B%20PURGE_SECRET%20is%20the%2032%2B%20character%20letters-and-digits%20secret),
   lalu login dengan GitHub.
2. Pilih nama repositori untuk salinanmu sendiri.
3. Isi `SHEET_ID` dan `PURGE_SECRET` saat diminta, lalu klik **Deploy**.
4. Tunggu selesai dan salin alamat website.
5. Panduan resmi:
   [Mulai dengan Vercel](https://vercel.com/docs/getting-started-with-vercel).

**Cek:** deploy selesai, pemilik kos punya alamat website yang diawali
`https://`, dan `SHEET_ID` serta `PURGE_SECRET` sudah diisi di variabel
lingkungan host.

## Langkah 9. Periksa website live

### Rute A

Ganti `<live-url>`, `<slug>` (slug lokasi pertama), dan `<PURGE_SECRET>`.

```bash
SITE_URL="https://<live-url>"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/locations/<slug>"
curl -s "$SITE_URL/purge?secret=<PURGE_SECRET>" | grep -o "Google Sheet (langsung)"
```

**Cek:** kedua cek HTTP mencetak `200`; cek purge mencetak
`Google Sheet (langsung)` (atau `Google Sheet (live)` kalau bahasa utamanya
English) dan halaman menampilkan jumlah lokasi dan kamar yang sesuai dari
Sheet. Halaman depan berisi nama kos, dan halaman lokasi berisi nama lokasi.
Kalau pemilik kos mengisi kamar, halaman lokasi berisi setidaknya satu kode
kamar.

### Rute B

Beri pemilik kos link pribadi ini untuk dibuka di browser:
`https://<site>/purge?secret=<PURGE_SECRET>`. Minta dia klik **Salin hasil**
(Copy result), lalu tempelkan teks halaman itu ke chat.

Periksa teks yang ditempel:

- **Sumber data** harus menulis `Google Sheet (langsung)` (atau
  `Google Sheet (live)` kalau bahasa utamanya English). Kalau menulis
  `Data contoh, SHEET_ID belum diisi`, perbaiki `SHEET_ID` di Langkah 8. Kalau
  menulis `Salinan tersimpan, Sheet tidak terjangkau`, periksa share di
  Langkah 4.
- Jumlah **Terbaca** harus cocok dengan jumlah lokasi dan kamar pemilik kos.
- Kalau **Masalah di Sheet** berisi sesuatu, perbaiki satu per satu bersama
  pemilik kos di Sheet (atau ulangi baris yang bermasalah), lalu buka lagi
  link purge yang sama.

Buka juga halaman depan dan satu halaman lokasi: nama kos dan nama lokasi harus
muncul, dan kamar harus muncul kalau pemilik kos menambahkannya.

**Cek:** teks purge menulis `Google Sheet (langsung)` (atau
`Google Sheet (live)`), jumlahnya cocok, dan tidak ada masalah. Kalau ada
masalah, semuanya sudah diperbaiki dan halaman menulis
`Tidak ada masalah di Sheet` (atau `No problems found in the Sheet`).

## Langkah 10. Uji perubahan dan serahkan

### Rute A

1. Isi dua sel krem di tab panduan Sheet (`Mulai di sini` / `Start here`), di
   bagian **Perbarui website** / **Refresh website**: ganti alamat website
   contoh (`https://namawebsite.com`) dengan alamat website live, dan ganti
   `GANTI_INI` / `CHANGE_ME` dengan rahasia. Sel di atasnya menjadi link
   Perbarui website yang bisa diklik setelah keduanya terisi. Sheet bisa
   dibaca siapa pun yang punya link, jadi rahasia ini terlihat oleh mereka;
   rahasia ini hanya untuk memperbarui website, jangan dipakai ulang untuk hal
   lain.
2. Kalau pemilik kos punya setidaknya satu kamar, uji perubahan: ubah status
   satu kamar di tab `kamar` / `rooms`, buka link Perbarui website (atau
   tunggu 1-2 menit), muat ulang website, dan lihat kamarnya berubah. Kembalikan
   statusnya ke nilai yang benar setelah itu.
3. Akhiri dengan: "Mulai sekarang kamu hanya perlu Sheet."
4. Serahkan secara pribadi: alamat website live, link Sheet, bookmark purge
   (`https://<site>/purge?secret=<PURGE_SECRET>`), dan panduan pemilik kos
   [`sop-client.md`](sop-client.md). Kirim link purge secara pribadi (pesan
   langsung atau email). Jangan pernah menaruhnya di tempat umum.

**Cek:** `git check-ignore .env my-kost.json my-kost.xlsx` menampilkan ketiga
path, `git status --short` tidak menampilkan rahasia atau file hasil persiapan,
dan pesan serah terima memuat keempat item di atas.

### Rute B

1. Isi dua sel krem di tab panduan Sheet (`Mulai di sini` / `Start here`), di
   bagian **Perbarui website** / **Refresh website**: ganti alamat website
   contoh (`https://namawebsite.com`) dengan alamat website live, dan ganti
   `GANTI_INI` / `CHANGE_ME` dengan rahasia. Sel di atasnya menjadi link
   Perbarui website yang bisa diklik setelah keduanya terisi. Sheet bisa
   dibaca siapa pun yang punya link, jadi rahasia ini terlihat oleh mereka;
   rahasia ini hanya untuk memperbarui website, jangan dipakai ulang untuk hal
   lain.
2. Kalau pemilik kos punya setidaknya satu kamar, uji perubahan: ubah status
   satu kamar di tab `kamar` / `rooms`, buka link Perbarui website (atau
   tunggu 1-2 menit), muat ulang website, dan lihat kamarnya berubah. Kembalikan
   statusnya ke nilai yang benar setelah itu.
3. Akhiri dengan: "Mulai sekarang kamu hanya perlu Sheet."
4. Serahkan secara pribadi: alamat website live, link Sheet, bookmark purge
   (`https://<site>/purge?secret=<PURGE_SECRET>`), dan panduan pemilik kos
   [`sop-client.md`](sop-client.md). Kirim link purge secara pribadi (pesan
   langsung atau email). Jangan pernah menaruhnya di tempat umum.

**Cek:** pemilik kos melihat kamar berubah setelah refresh, Sheet sudah berisi
dua sel perbarui, dan serah terima memuat keempat item di atas.

## Kalau ada yang aneh

| Gejala                                                       | Perbaikan                                                                                                                                                 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check:sheet` bilang "not shared or unreachable"             | Atur Akses umum Sheet ke **Siapa saja yang memiliki link > Pelihat**, dan pakai link biasa `/spreadsheets/d/<id>/edit`.                                   |
| `/purge` bilang "Sheet unreachable" atau "could not be read" | Sama: periksa share; buka Sheet sekali untuk memastikan itu Google Sheet (bukan file `.xlsx`), lalu buka `/purge` lagi.                                   |
| `check:sheet` bilang tab hilang atau diganti nama            | Nama tab peka huruf besar-kecil: `config`, `lokasi`, `kamar`, dan (kalau dipakai) `denah`. Nama Inggris `locations`, `rooms`, `floor_plan` juga diterima. |
| `check:sheet` bilang kolom hilang                            | Kembalikan nama header persis di baris 1; lihat [`sheet-template.md`](sheet-template.md).                                                                 |
| `check:sheet` melaporkan baris gagal                         | Perbaiki isian yang disebut di baris itu; baris dengan sel wajib kosong dilewati oleh website.                                                            |
| `check:sheet` bilang slug dobel                              | Beri setiap baris lokasi `slug` unik (huruf kecil, tanpa spasi).                                                                                          |
| `check:sheet` bilang tab kamar tidak punya slug yang cocok   | Isi `lokasi_slug` dengan `slug` dari tab lokasi.                                                                                                          |
| `check:sheet` bilang `wa_default` / `whatsapp` salah         | Isi dengan nomor pemilik kos: digit dengan kode negara, tanpa `+`, tidak diawali `0`, dan ganti contoh `6280000000000`.                                   |
| `/purge` bilang "Purge not switched on"                      | `PURGE_SECRET` kosong di variabel lingkungan host; isi lalu deploy ulang.                                                                                 |
| Perubahan butuh lebih dari 2 menit                           | Jendela CDN normal; buka bookmark purge atau link Perbarui website untuk refresh instan.                                                                  |
| `check:sheet` mencatat `denah` / `floor_plan` tidak ada      | Tab opsional; denah kamar tetap tampil sebagai daftar per lantai.                                                                                         |
| Netlify bilang kredit habis dan website berhenti             | Netlify Free menghentikan website sampai bulan berikutnya kalau kredit habis; periksa paket terbaru atau tunggu.                                          |
