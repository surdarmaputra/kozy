"""Regenerates the client Sheet templates from sample JSON.

    python3 scripts/make-sheet-template.py [--lang id|en] [--data path.json] [--out path.xlsx]

Defaults:
  id: src/data/snapshot.json -> docs/kozy-sheet-template.xlsx
  en: scripts/sample-en.json -> docs/kozy-sheet-template-en.xlsx

The JSON has the shape of snapshot.json; `denah` may be missing. Run it
whenever a column or a sample changes, or to pre-fill a template with another
kost's data. After saving, the file is reopened and the script exits non-zero
unless every data tab's header and rows equal the input records.
"""

import argparse
import json
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.properties import PageSetupProperties

ROOT = Path(__file__).resolve().parent.parent

INK = 'FF17231D'
GREEN = 'FF1F4D3A'
GREEN_MID = 'FF3F9B4F'
AMBER = 'FFE9A23B'
CREAM = 'FFFCF3E0'
CREAM_ALT = 'FFFEF8EB'
PALE = 'FFF3F7F1'
GREY = 'FFE7E5E4'
GREY_ALT = 'FFEFEDEC'
MUTED = 'FF6B7A72'
LINE = 'FFE3E0DB'
WHITE = 'FFFFFFFF'

KOSONG_BG, KOSONG_FG = 'FFDCF3E4', 'FF156F45'
BOOK_BG, BOOK_FG = 'FFFBEED5', 'FF8A5A16'
ISI_BG, ISI_FG = 'FFF1EFEC', 'FF57534E'

F = 'Figtree'
thin = Side(style='thin', color=LINE)
box = Border(left=thin, right=thin, top=thin, bottom=thin)

# (key, required, wrap, width, format, note_id, note_en). The key is the
# canonical JSON field; the header name and optional suffix come from the
# language. format: '@' text, '0' whole number, '0.0000##' coordinate,
# 'locked' text in the greyed non-editable col.
CONFIG_COLS = [
    (
        'key', True, False, 22, 'locked',
        'WAJIB · Jangan diubah. Nama kunci yang dibaca website. Contoh: brand',
        'Required · Do not change. Key names read by the website. Example: brand',
    ),
    (
        'value', True, True, 96, '@',
        'WAJIB untuk kunci wajib · Isi nilainya sesuai kunci. Contoh: Kozy Bali, '
        'atau nomor WA 6281234567890 tanpa + dan tanpa spasi. Kunci bertanda '
        '(opsional) boleh kosong dan memakai bawaan website.',
        'Required for required keys · Fill in the value for each key. Example: '
        'Kozy Bali, or WhatsApp number 6281234567890 without + or spaces. Keys '
        'marked (optional) may be left blank and use the site default.',
    ),
]

LOKASI_BASE_COLS = [
    (
        'slug', True, False, 16, '@',
        'WAJIB · Alamat halaman, huruf kecil tanpa spasi. Contoh: canggu',
        'Required · Page address, lowercase with no spaces. Example: canggu',
    ),
    (
        'nama', True, False, 24, '@',
        'WAJIB · Nama lokasi yang tampil di website. Contoh: Kozy Canggu',
        'Required · Location name shown on the website. Example: Kozy Canggu',
    ),
    (
        'alamat', False, True, 44, '@',
        'Opsional · Alamat lengkap lokasi. '
        'Contoh: Jl. Pantai Berawa No. 88, Canggu',
        'Optional · Full address of the location. '
        'Example: Jl. Pantai Berawa No. 88, Canggu',
    ),
    (
        'gmaps_url', False, True, 34, '@',
        'Opsional · Tautan Google Maps untuk tombol rute. '
        'Contoh: https://maps.google.com/?q=-8.6478,115.1385',
        'Optional · Google Maps link for the directions button. '
        'Example: https://maps.google.com/?q=-8.6478,115.1385',
    ),
    (
        'lat', False, False, 10, '0.0000##',
        'Opsional · Lintang peta, angka dengan 4 desimal. Contoh: -8.6478',
        'Optional · Map latitude, number with 4 decimals. Example: -8.6478',
    ),
    (
        'lng', False, False, 10, '0.0000##',
        'Opsional · Bujur peta, angka dengan 4 desimal. Contoh: 115.1385',
        'Optional · Map longitude, number with 4 decimals. Example: 115.1385',
    ),
    (
        'deskripsi', False, True, 62, '@',
        'Opsional · Dua sampai tiga kalimat tentang lokasi. '
        'Contoh: Jalan kaki sepuluh menit ke Pantai Berawa.',
        'Optional · Two to three sentences about the location. '
        'Example: A ten-minute walk to Pantai Berawa.',
    ),
    (
        'fasilitas', False, True, 46, '@',
        'Opsional · Fasilitas bersama, dipisah koma. '
        'Contoh: Wi-Fi, Dapur bersama, Parkir motor',
        'Optional · Shared facilities, separated by commas. '
        'Example: Wi-Fi, Shared kitchen, Motorbike parking',
    ),
    (
        'nomor_wa', False, False, 16, '@',
        'Opsional · Nomor WA lokasi, tanpa + dan tanpa spasi. '
        'Contoh: 6281234567890. Kosongkan untuk memakai nomor utama di config.',
        'Optional · WhatsApp number for this location, no + and no spaces. '
        'Example: 6281234567890. Leave blank to use the main number in config.',
    ),
    (
        'foto_urls', False, True, 52, '@',
        'Opsional · Link foto dipisah koma, foto pertama jadi foto utama. '
        'Contoh: https://drive.google.com/...',
        'Optional · Photo links separated by commas, the first photo is the '
        'main photo. Example: https://drive.google.com/...',
    ),
    (
        'aktif', True, False, 9, '@',
        'WAJIB · TRUE untuk tampil di website, FALSE untuk menyembunyikan '
        'tanpa menghapus baris. Contoh: TRUE',
        'Required · TRUE to show on the website, FALSE to hide without '
        'deleting the row. Example: TRUE',
    ),
]

KAMAR_BASE_COLS = [
    (
        'kode', True, False, 10, '@',
        'WAJIB · Kode kamar, tampil di denah kamar. Contoh: A1',
        'Required · Room code, shown on the floor plan. Example: A1',
    ),
    (
        'lokasi_slug', True, False, 17, '@',
        'WAJIB · Pilih dari dropdown. Harus sama persis dengan slug di tab '
        'lokasi. Contoh: canggu',
        'Required · Pick from the dropdown. Must match a slug in the '
        'locations tab exactly. Example: canggu',
    ),
    (
        'lantai', False, False, 9, '0',
        'Opsional · Nomor lantai, angka bulat. Contoh: 1',
        'Optional · Floor number, whole number. Example: 1',
    ),
    (
        'luas_m2', False, False, 10, '0',
        'Opsional · Luas kamar dalam meter persegi, angka saja. Contoh: 12',
        'Optional · Room size in square metres, number only. Example: 12',
    ),
    (
        'tipe', False, False, 16, '@',
        'Opsional · Nama tipe kamar, pilih dari dropdown. Tulis sama persis '
        'untuk kamar setipe. Contoh: Standard',
        'Optional · Room type name, pick from the dropdown. Write exactly the '
        'same for rooms of the same type. Example: Standard',
    ),
    (
        'harga_bulanan', False, False, 16, '0',
        'Opsional · Harga sewa per bulan, angka saja tanpa mata uang dan '
        'tanpa pemisah ribuan. Contoh: 1250000',
        'Optional · Monthly rent, number only without currency symbol or '
        'thousands separators. Example: 1250000',
    ),
    (
        'status', True, False, 14, '@',
        'WAJIB · Pilih dari dropdown: kosong, dibooking, atau terisi. '
        'Contoh: kosong',
        'Required · Pick from the dropdown: available, booked, or occupied. '
        'Example: available',
    ),
    (
        'fasilitas', False, True, 54, '@',
        'Opsional · Fasilitas kamar, dipisah koma. '
        'Contoh: AC, Kasur 160x200, Kamar mandi dalam',
        'Optional · Room facilities, separated by commas. '
        'Example: AC, 160x200 bed, Private bathroom',
    ),
    (
        'foto_urls', False, True, 46, '@',
        'Opsional · Link foto dipisah koma, foto pertama jadi foto utama. '
        'Contoh: https://drive.google.com/...',
        'Optional · Photo links separated by commas, the first photo is the '
        'main photo. Example: https://drive.google.com/...',
    ),
    (
        'catatan', False, True, 34, '@',
        'Opsional · Satu kalimat, boleh kosong. Tampil saat kamar diketuk. '
        'Contoh: Ditahan sampai 18 September',
        'Optional · One sentence, may be blank. Shown when a room is tapped. '
        'Example: Held until 18 September',
    ),
    (
        'aktif', True, False, 9, '@',
        'WAJIB · TRUE untuk tampil di website, FALSE untuk menyembunyikan '
        'tanpa menghapus baris. Contoh: TRUE',
        'Required · TRUE to show on the website, FALSE to hide without '
        'deleting the row. Example: TRUE',
    ),
]

DENAH_COLS = [
    (
        'lokasi_slug', True, False, 16, '@',
        'WAJIB · Pilih dari dropdown. Harus sama persis dengan slug di tab '
        'lokasi. Contoh: canggu',
        'Required · Pick from the dropdown. Must match a slug in the '
        'locations tab exactly. Example: canggu',
    ),
    (
        'lantai', True, False, 9, '0',
        'WAJIB · Nomor lantai, sama dengan kolom lantai di tab kamar. '
        'Contoh: 1',
        'Required · Floor number, same as the floor column in the rooms tab. '
        'Example: 1',
    ),
    (
        'baris', True, False, 9, '0',
        'WAJIB · Urutan baris denah, 1 paling depan. Contoh: 2',
        'Required · Row order on the floor plan, 1 is at the front. Example: 2',
    ),
    (
        'sel', True, True, 64, '@',
        'WAJIB · Isi kotak dari kiri ke kanan, dipisah koma. Kode kamar, atau '
        'pintu, tangga, lift, lorong, titik (.) untuk kotak kosong, atau teks '
        'bebas. Contoh: A1, A2, lorong, A3',
        'Required · Fill cells from left to right, separated by commas. Room '
        'code, or door, stairs, elevator, hallway, a dot (.) for an empty '
        'cell, or free text. Example: A1, A2, hallway, A3',
    ),
    (
        'arah', False, False, 12, '@',
        'Opsional · Arah mata angin di salah satu baris lantai: utara, '
        'selatan, timur, atau barat. Contoh: utara',
        'Optional · Compass direction on one row of the floor: north, south, '
        'east, or west. Example: north',
    ),
]

LOKASI_SECOND_COLS = {
    'id': [
        (
            'deskripsi_en', False, True, 62, '@',
            'Opsional · Deskripsi lokasi dalam bahasa Inggris. Kosongkan '
            'untuk memakai deskripsi di atas.',
            '',
        ),
        (
            'fasilitas_en', False, True, 46, '@',
            'Opsional · Fasilitas bersama dalam bahasa Inggris, dipisah koma. '
            'Kosongkan untuk memakai fasilitas di atas.',
            '',
        ),
    ],
    'en': [
        (
            'deskripsi_id', False, True, 62, '@',
            '',
            'Optional · Location description in Indonesian. Leave blank to '
            'use the description above.',
        ),
        (
            'fasilitas_id', False, True, 46, '@',
            '',
            'Optional · Shared facilities in Indonesian, separated by commas. '
            'Leave blank to use the facilities above.',
        ),
    ],
}

KAMAR_SECOND_COLS = {
    'id': [
        (
            'tipe_en', False, False, 16, '@',
            'Opsional · Nama tipe kamar dalam bahasa Inggris. Kosongkan untuk '
            'memakai tipe di atas.',
            '',
        ),
        (
            'fasilitas_en', False, True, 54, '@',
            'Opsional · Fasilitas kamar dalam bahasa Inggris, dipisah koma. '
            'Kosongkan untuk memakai fasilitas di atas.',
            '',
        ),
        (
            'catatan_en', False, True, 34, '@',
            'Opsional · Catatan kamar dalam bahasa Inggris. Kosongkan untuk '
            'memakai catatan di atas.',
            '',
        ),
    ],
    'en': [
        (
            'tipe_id', False, False, 16, '@',
            '',
            'Optional · Room type name in Indonesian. Leave blank to use the '
            'type above.',
        ),
        (
            'fasilitas_id', False, True, 54, '@',
            '',
            'Optional · Room facilities in Indonesian, separated by commas. '
            'Leave blank to use the facilities above.',
        ),
        (
            'catatan_id', False, True, 34, '@',
            '',
            'Optional · Room note in Indonesian. Leave blank to use the note '
            'above.',
        ),
    ],
}

COLUMNS = {
    'config': {'id': CONFIG_COLS, 'en': CONFIG_COLS},
    'lokasi': {
        'id': LOKASI_BASE_COLS + LOKASI_SECOND_COLS['id'],
        'en': LOKASI_BASE_COLS + LOKASI_SECOND_COLS['en'],
    },
    'kamar': {
        'id': KAMAR_BASE_COLS + KAMAR_SECOND_COLS['id'],
        'en': KAMAR_BASE_COLS + KAMAR_SECOND_COLS['en'],
    },
    'denah': {'id': DENAH_COLS, 'en': DENAH_COLS},
}

TABS = ('config', 'lokasi', 'kamar', 'denah')

TAB_NAMES = {
    'id': {
        'config': 'config',
        'lokasi': 'lokasi',
        'kamar': 'kamar',
        'denah': 'denah',
        'guide': 'Mulai di sini',
        'summary': '🔒 Ringkasan',
    },
    'en': {
        'config': 'config',
        'lokasi': 'locations',
        'kamar': 'rooms',
        'denah': 'floor_plan',
        'guide': 'Start here',
        'summary': '🔒 Summary',
    },
}

HEADER_NAMES = {
    'id': {},
    'en': {
        'nama': 'name',
        'alamat': 'address',
        'deskripsi': 'description',
        'fasilitas': 'facilities',
        'nomor_wa': 'whatsapp',
        'foto_urls': 'photo_urls',
        'aktif': 'active',
        'kode': 'code',
        'lokasi_slug': 'location_slug',
        'lantai': 'floor',
        'luas_m2': 'size_m2',
        'tipe': 'type',
        'harga_bulanan': 'monthly_price',
        'catatan': 'notes',
        'baris': 'row',
        'sel': 'cells',
        'arah': 'direction',
        'wa_default': 'whatsapp',
        'alamat_kantor': 'office_address',
        'bahasa': 'main_language',
        'mata_uang': 'currency',
        'warna_utama': 'main_color',
        'warna_aksen': 'accent_color',
        'judul_utama': 'headline',
        'judul_kamar': 'rooms_heading',
        'judul_ketersediaan': 'availability_heading',
        'judul_kontak': 'contact_heading',
        'teks_kontak': 'contact_text',
        'deskripsi_id': 'description_id',
        'fasilitas_id': 'facilities_id',
        'tipe_id': 'type_id',
        'catatan_id': 'notes_id',
        'tagline_id': 'tagline_id',
    },
}

CONFIG_KEYS = (
    ('brand', True),
    ('tagline', False),
    ('wa_default', True),
    ('alamat_kantor', False),
    ('bahasa', False),
    ('mata_uang', False),
    ('warna_utama', False),
    ('warna_aksen', False),
    ('judul_utama', False),
    ('judul_kamar', False),
    ('judul_ketersediaan', False),
    ('judul_kontak', False),
    ('teks_kontak', False),
)

CONFIG_SECOND_KEY = {'id': 'tagline_en', 'en': 'tagline_id'}
CONFIG_DEFAULTS = {
    'id': {'bahasa': 'id', 'mata_uang': 'IDR'},
    'en': {'bahasa': 'en', 'mata_uang': 'USD'},
}

STATUS_VALUES = {
    'id': ('kosong', 'dibooking', 'terisi'),
    'en': ('available', 'booked', 'occupied'),
}
STATUS_COLOURS = {
    'id': (
        ('kosong', KOSONG_BG, KOSONG_FG),
        ('dibooking', BOOK_BG, BOOK_FG),
        ('terisi', ISI_BG, ISI_FG),
    ),
    'en': (
        ('available', KOSONG_BG, KOSONG_FG),
        ('booked', BOOK_BG, BOOK_FG),
        ('occupied', ISI_BG, ISI_FG),
    ),
}
ARAH_VALUES = {
    'id': 'utara,selatan,timur,barat',
    'en': 'north,south,east,west',
}

GUIDE = {
    'id': {
        'title': 'Mulai di sini',
        'subtitle': 'Panduan singkat mengisi Sheet Kozy. Website membaca file '
        'ini langsung, tanpa aplikasi lain.',
        'how': '🧭 Cara kerja',
        'steps': (
            '1. Unggah file ini ke Google Drive lalu simpan sebagai Google '
            'Sheets.',
            '2. Isi tab config dan satu lokasi. Tab kamar dan denah opsional.',
            '3. Buka Share > General access > Anyone with the link > Viewer.',
            '4. Hubungkan Sheet ini ke website sekali saja memakai link-nya '
            '(panduan AI yang mengerjakan).',
            '5. Isi link Perbarui website di bawah.',
            '6. Setiap hari: ubah status kamar, klik link Perbarui website '
            'atau tunggu 1-2 menit, lalu muat ulang website.',
        ),
        'change': '✏️ Yang boleh diubah',
        'changes': (
            '- Isi baris di tab config, lokasi, kamar, dan denah, termasuk '
            'menambah baris baru.',
            '- Status kamar, harga, luas, lantai, tipe, fasilitas, foto, '
            'catatan, dan nomor WA.',
            '- Kolom dan key bertanda (opsional) boleh dikosongkan; kosong '
            'berarti memakai bawaan website.',
            '- Kolom value di tab config.',
        ),
        'keep': '🔒 Yang jangan diubah',
        'keeps': (
            '- Baris 1 setiap tab: nama kolom dipakai website untuk membaca '
            'data.',
            '- Nama tab: config, lokasi, kamar, denah. Huruf kecil dan persis.',
            '- Kolom key di tab config: hanya nilai di kolom value yang boleh '
            'diubah.',
            '- Sharing file: tetap Anyone with the link, Viewer. Kalau '
            'dicabut, website tidak bisa membaca data.',
            '- Untuk menyembunyikan lokasi atau kamar, isi aktif = FALSE. '
            'Jangan hapus barisnya.',
        ),
        'colours': '🎨 Arti warna',
        'legend': (
            ('Hijau tua = nama kolom wajib di baris 1', GREEN, WHITE),
            ('Hijau muda = nama kolom opsional di baris 1', GREEN_MID, WHITE),
            ('Krem = sel yang boleh diubah', CREAM, INK),
            (
                'Hijau pucat = sel yang hanya dibaca, terisi otomatis di tab '
                'Ringkasan',
                PALE,
                INK,
            ),
            (
                'Abu-abu = sel yang terkunci, jangan diubah. Contoh: kolom '
                'key di tab config',
                GREY,
                INK,
            ),
        ),
        'refresh': '🔄 Perbarui website',
        'refresh_instruction': 'Ganti dua sel krem ini dengan alamat website '
        '(contoh: https://namawebsite.com) dan rahasia dari developer '
        '(GANTI_INI).',
        'address_placeholder': 'https://namawebsite.com',
        'secret_placeholder': 'GANTI_INI',
        'refresh_message': 'Isi dua sel krem dulu',
        'refresh_label': 'Perbarui website',
        'refresh_note': 'Setelah kedua sel krem diganti, sel di atas menjadi '
        'link Perbarui website yang bisa diklik. Tanpa link ini, perubahan '
        'muncul sendiri dalam 1-2 menit.',
        'secret_note': 'Rahasia ini hanya untuk memperbarui website. Siapa '
        'pun yang punya link Sheet bisa melihatnya.',
        'help': '🛟 Kalau ada yang aneh',
        'helps': (
            '- Buka link Perbarui website. Halaman itu menyebut sumber data, '
            'jumlah baris terbaca, dan baris yang dilewati.',
            '- Pastikan sharing masih Anyone with the link, Viewer dan nama '
            'tab tidak berubah.',
            '- Website memakai data terakhir yang tersimpan kalau Sheet '
            'bermasalah, jadi halaman tidak pernah kosong.',
        ),
    },
    'en': {
        'title': 'Start here',
        'subtitle': 'A short guide to filling in this Kozy Sheet. The website '
        'reads this file directly, with no other app.',
        'how': '🧭 How it works',
        'steps': (
            '1. Upload this file to Google Drive and save it as Google Sheets.',
            '2. Fill in config and one location. Rooms and floor plan are '
            'optional.',
            '3. Open Share > General access > Anyone with the link > Viewer.',
            '4. Connect the Sheet to the website once using its link (the AI '
            'guide does this).',
            '5. Fill in the Refresh website link below.',
            '6. Daily: change a room status, click the Refresh website link '
            'or wait 1-2 minutes, then reload the site.',
        ),
        'change': '✏️ What you can change',
        'changes': (
            '- Fill rows in the config, locations, rooms, and floor_plan tabs, '
            'including adding new rows.',
            '- Room status, price, size, floor, type, facilities, photos, '
            'notes, and WhatsApp number.',
            '- Columns and keys marked (optional) may be left blank; blank '
            'uses the site default.',
            '- Values in the config value column.',
        ),
        'keep': '🔒 What not to change',
        'keeps': (
            '- Row 1 of every tab: column names are used by the website to '
            'read the data.',
            '- Tab names: config, locations, rooms, floor_plan. Lowercase and '
            'exact.',
            '- The key column in config: only values in the value column may '
            'be changed.',
            '- File sharing: keep Anyone with the link, Viewer. If removed, '
            'the website cannot read the data.',
            '- To hide a location or room, set active = FALSE. Do not delete '
            'the row.',
        ),
        'colours': '🎨 Colour key',
        'legend': (
            ('Dark green = required column name in row 1', GREEN, WHITE),
            ('Light green = optional column name in row 1', GREEN_MID, WHITE),
            ('Cream = editable cell', CREAM, INK),
            (
                'Pale green = read-only cell, filled automatically in Summary',
                PALE,
                INK,
            ),
            (
                'Grey = locked cell, do not change. Example: key column in '
                'config',
                GREY,
                INK,
            ),
        ),
        'refresh': '🔄 Refresh website',
        'refresh_instruction': 'Update these two cream cells with the website '
        'address (example: https://namawebsite.com) and the secret from the '
        'developer (CHANGE_ME).',
        'address_placeholder': 'https://namawebsite.com',
        'secret_placeholder': 'CHANGE_ME',
        'refresh_message': 'Fill in the two cream cells first',
        'refresh_label': 'Refresh website',
        'refresh_note': 'Once both cream cells are changed, the cell above '
        'becomes a clickable Refresh website link. Without the link, changes '
        'appear on their own within 1-2 minutes.',
        'secret_note': 'The secret only refreshes the website. Anyone with the '
        'Sheet link can see it.',
        'help': '🛟 If something looks wrong',
        'helps': (
            '- Open the Refresh website link. That page shows the data source, '
            'rows read, and skipped rows.',
            '- Make sure sharing is still Anyone with the link, Viewer and '
            'the tab names did not change.',
            '- The website uses the last saved data if the Sheet has a '
            'problem, so the page is never empty.',
        ),
    },
}

SUMMARY = {
    'id': {
        'banner': '🔒 Hanya dibaca · terisi otomatis',
        'total': 'Total kamar',
        'status_labels': ('Kosong', 'Dibooking', 'Terisi'),
        'location': 'Lokasi',
        'lowest': 'Harga terendah',
    },
    'en': {
        'banner': '🔒 Read only · filled automatically',
        'total': 'Total rooms',
        'status_labels': ('Available', 'Booked', 'Occupied'),
        'location': 'Location',
        'lowest': 'Lowest price',
    },
}


def header_name(key, required, lang):
    base = HEADER_NAMES[lang].get(key, key)
    if not required:
        base += ' (opsional)' if lang == 'id' else ' (optional)'
    return base


def parse_number(value, column):
    """Sheet numbers arrive as text in snapshot.json; write them as numbers so
    Google exports them with the cell's number format (no `Rp`, no thousands)."""
    if value is None:
        return None
    if isinstance(value, bool):
        raise ValueError(f'{column}: expected a number, got {value!r}')
    if isinstance(value, (int, float)):
        number = float(value)
    else:
        text = str(value).strip()
        if text == '':
            return None
        try:
            number = float(text)
        except ValueError as exc:
            raise ValueError(f'{column}: expected a number, got {value!r}') from exc
    return int(number) if number.is_integer() else number


def as_number(value):
    if value is None:
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip()
    return None if text == '' else float(text)


def header_row(ws, cols, lang, row=1):
    for col, (key, required, _wrap, width, _fmt, note_id, note_en) in enumerate(
        cols, start=1
    ):
        cell = ws.cell(row=row, column=col, value=header_name(key, required, lang))
        cell.font = Font(name=F, size=10, bold=True, color=WHITE)
        cell.fill = PatternFill('solid', fgColor=GREEN if required else GREEN_MID)
        cell.alignment = Alignment(horizontal='left', vertical='center')
        cell.border = box
        note = note_id if lang == 'id' else note_en
        cell.comment = Comment(note, 'Kozy', width=320, height=130)
        ws.column_dimensions[get_column_letter(col)].width = width
    ws.row_dimensions[row].height = 26
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


def body(ws, rows, cols, limit):
    for r in range(2, limit + 1):
        record = rows[r - 2] if r - 2 < len(rows) else None
        zebra = r % 2 == 1
        for c, (key, _required, wrap, _width, fmt, _note_id, _note_en) in enumerate(
            cols, start=1
        ):
            if record is None:
                value = None
            elif fmt in ('0', '0.0000##'):
                value = parse_number(record.get(key), key)
            else:
                raw = record.get(key, '')
                value = None if raw in (None, '') else (raw if isinstance(raw, str) else str(raw))
            cell = ws.cell(row=r, column=c, value=value)
            cell.font = Font(name=F, size=10, color=MUTED if fmt == 'locked' else INK)
            cell.border = box
            cell.alignment = Alignment(vertical='top', horizontal='left', wrap_text=wrap)
            cell.number_format = '@' if fmt in ('@', 'locked') else fmt
            if fmt == 'locked':
                cell.fill = PatternFill('solid', fgColor=GREY_ALT if zebra else GREY)
            else:
                cell.fill = PatternFill('solid', fgColor=CREAM_ALT if zebra else CREAM)


def put(ws, row, col, text, *, size=11, bold=False, color=INK, fill=None, wrap=True, height=None):
    cell = ws.cell(row=row, column=col, value=text)
    cell.font = Font(name=F, size=size, bold=bold, color=color)
    cell.alignment = Alignment(vertical='top', wrap_text=wrap)
    if fill:
        cell.fill = PatternFill('solid', fgColor=fill)
    if height:
        ws.row_dimensions[row].height = height
    return cell


def section(ws, row, title):
    put(ws, row, 1, title, size=12, bold=True, color=GREEN, wrap=False, height=24)
    return row + 1


def page_setup(ws, *, landscape, print_area, fit_to_height=1):
    ws.print_area = print_area
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = 'landscape' if landscape else 'portrait'
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = fit_to_height
    ws.page_margins.left = ws.page_margins.right = 0.3
    ws.page_margins.top = ws.page_margins.bottom = 0.4


def config_records(data, lang):
    provided = {}
    for item in data.get('config', []):
        raw_key = str(item.get('key', '')).strip().lower()
        if raw_key:
            value = item.get('value')
            provided[raw_key] = '' if value is None else str(value)
    defaults = CONFIG_DEFAULTS[lang]
    rows = []
    for key, required in CONFIG_KEYS:
        if key in defaults and (key not in provided or provided[key].strip() == ''):
            value = defaults[key]
        else:
            value = provided.get(key, '')
        rows.append({'key': header_name(key, required, lang), 'value': value})
    second = CONFIG_SECOND_KEY[lang]
    rows.append({
        'key': header_name(second, False, lang),
        'value': provided.get(second, ''),
    })
    return rows


def rows_for(tab, data, lang):
    if tab == 'config':
        return config_records(data, lang)
    return data.get(tab) or []


def refresh_formula(address, secret, lang):
    address_norm = (
        f'IF(RIGHT(TRIM({address}),1)="/",'
        f'LEFT(TRIM({address}),LEN(TRIM({address}))-1),TRIM({address}))'
    )
    condition = (
        f'OR(TRIM({address})="",'
        f'{address_norm}="{GUIDE[lang]["address_placeholder"]}",'
        f'TRIM({secret})="",'
        f'TRIM({secret})="{GUIDE[lang]["secret_placeholder"]}")'
    )
    return (
        f'=IF({condition},"{GUIDE[lang]["refresh_message"]}",'
        f'HYPERLINK({address_norm}&"/purge?secret="&TRIM({secret}),'
        f'"{GUIDE[lang]["refresh_label"]}"))'
    )


def build_guide(wb, lang):
    text = GUIDE[lang]
    ws = wb.create_sheet(TAB_NAMES[lang]['guide'], 0)
    ws.sheet_properties.tabColor = AMBER
    ws.sheet_view.showGridLines = False
    ws.column_dimensions['A'].width = 76

    put(ws, 1, 1, text['title'], size=18, bold=True, color=GREEN, wrap=False, height=30)
    put(ws, 2, 1, text['subtitle'], size=11, color=GREEN_MID)

    r = 4
    r = section(ws, r, text['how'])
    for line in text['steps']:
        put(ws, r, 1, line, size=11)
        r += 1
    r += 1

    r = section(ws, r, text['change'])
    for line in text['changes']:
        put(ws, r, 1, line, size=11)
        r += 1
    r += 1

    r = section(ws, r, text['keep'])
    for line in text['keeps']:
        put(ws, r, 1, line, size=11)
        r += 1
    r += 1

    r = section(ws, r, text['colours'])
    for line, bg, fg in text['legend']:
        put(ws, r, 1, line, size=11, color=fg, fill=bg, wrap=False, height=22)
        r += 1
    r += 1

    r = section(ws, r, text['refresh'])
    put(ws, r, 1, text['refresh_instruction'], size=11, bold=True)
    r += 1

    address_cell = put(
        ws, r, 1, text['address_placeholder'],
        size=11, bold=True, fill=CREAM, wrap=False, height=22,
    )
    address_cell.border = box
    address_cell.number_format = '@'
    address_ref = f'A{r}'
    r += 1

    secret_cell = put(
        ws, r, 1, text['secret_placeholder'],
        size=11, bold=True, fill=CREAM, wrap=False, height=22,
    )
    secret_cell.border = box
    secret_cell.number_format = '@'
    secret_ref = f'A{r}'
    r += 1

    link_cell = put(
        ws, r, 1, refresh_formula(address_ref, secret_ref, lang),
        size=11, bold=True, color=GREEN, fill=PALE, wrap=False, height=22,
    )
    link_cell.border = box
    r += 1

    put(ws, r, 1, text['refresh_note'], size=11)
    r += 1
    put(ws, r, 1, text['secret_note'], size=11)
    r += 1
    r += 1

    r = section(ws, r, text['help'])
    for line in text['helps']:
        put(ws, r, 1, line, size=11)
        r += 1
    last_row = r - 1

    page_setup(ws, landscape=False, print_area=f'A1:A{last_row}')
    return ws


def build_summary(wb, lang):
    text = SUMMARY[lang]
    names = TAB_NAMES[lang]
    statuses = STATUS_VALUES[lang]
    ws = wb.create_sheet(names['summary'], 1)
    ws.sheet_properties.tabColor = GREEN
    ws.sheet_view.showGridLines = False
    for col, width in zip('ABCDE', (30, 12, 12, 12, 18)):
        ws.column_dimensions[col].width = width

    def band(row, fill, *, size=10, bold=False, color=INK, height=None):
        for col in range(1, 6):
            cell = ws.cell(row=row, column=col)
            cell.fill = PatternFill('solid', fgColor=fill)
            cell.font = Font(name=F, size=size, bold=bold, color=color)
            cell.alignment = Alignment(
                vertical='center', horizontal='center' if col > 1 else 'left',
                wrap_text=col == 1,
            )
        if height:
            ws.row_dimensions[row].height = height

    band(1, GREEN, size=10, bold=True, color=WHITE, height=22)
    ws.cell(row=1, column=1, value=text['banner'])
    ws.merge_cells('A1:E1')

    band(3, GREEN, size=10, bold=True, color=WHITE, height=22)
    for col, label in enumerate((text['total'], *text['status_labels']), start=1):
        ws.cell(row=3, column=col, value=label)

    lokasi_tab = names['lokasi']
    kamar_tab = names['kamar']
    active = f'UPPER({kamar_tab}!$K$2:$K$400&"")<>"FALSE"'
    rooms = f'{kamar_tab}!$A$2:$A$400<>""'
    band(4, PALE, size=15, bold=True, color=GREEN, height=30)
    ws.cell(row=4, column=1, value=f'=SUMPRODUCT(({rooms})*({active}))')
    for col, status in ((2, statuses[0]), (3, statuses[1]), (4, statuses[2])):
        ws.cell(
            row=4, column=col,
            value=f'=SUMPRODUCT(({rooms})*({kamar_tab}!$G$2:$G$400="{status}")*({active}))',
        )
    for col in range(1, 5):
        ws.cell(row=4, column=col).number_format = '0'
    ws.row_dimensions[5].height = 8

    band(6, GREEN, size=10, bold=True, color=WHITE, height=22)
    for col, label in enumerate(
        (text['location'], *text['status_labels'], text['lowest']), start=1
    ):
        ws.cell(row=6, column=col, value=label)

    for offset in range(20):
        r = 7 + offset
        lok_row = 2 + offset
        band(r, PALE if r % 2 == 1 else WHITE, size=10)
        ws.cell(
            row=r, column=1,
            value=f'=IF({lokasi_tab}!$A{lok_row}="","",{lokasi_tab}!$B{lok_row})',
        )
        for col, status in ((2, statuses[0]), (3, statuses[1]), (4, statuses[2])):
            ws.cell(
                row=r, column=col,
                value=(
                    f'=IF({lokasi_tab}!$A{lok_row}="","",SUMPRODUCT('
                    f'({kamar_tab}!$B$2:$B$400={lokasi_tab}!$A{lok_row})*'
                    f'({kamar_tab}!$G$2:$G$400="{status}")*({active})))'
                ),
            )
            ws.cell(row=r, column=col).number_format = '0'
        ws.cell(
            row=r, column=5,
            value=(
                f'=IF({lokasi_tab}!$A{lok_row}="","",IF(B{r}=0,"-",SUMPRODUCT(MIN(IF('
                f'({kamar_tab}!$B$2:$B$400={lokasi_tab}!$A{lok_row})*'
                f'({kamar_tab}!$G$2:$G$400="{statuses[0]}")*({active}),'
                f'{kamar_tab}!$F$2:$F$400)))))'
            ),
        )
        price = ws.cell(row=r, column=5)
        price.number_format = '#,##0'
        price.alignment = Alignment(vertical='center', horizontal='right')

    page_setup(ws, landscape=False, print_area='A1:E26')
    return ws


def build_workbook(data, lang):
    names = TAB_NAMES[lang]
    wb = Workbook()
    wb.calculation.fullCalcOnLoad = True

    # ------------------------------------------------------------ config
    ws = wb.active
    ws.title = names['config']
    ws.sheet_properties.tabColor = GREEN_MID
    config_rows = rows_for('config', data, lang)
    header_row(ws, COLUMNS['config'][lang], lang)
    body(ws, config_rows, COLUMNS['config'][lang], max(1 + len(config_rows), 2))
    page_setup(ws, landscape=True, print_area=f'A1:B{1 + len(config_rows)}')

    # ------------------------------------------------------------ lokasi
    ws = wb.create_sheet(names['lokasi'])
    ws.sheet_properties.tabColor = GREEN_MID
    lokasi_rows = rows_for('lokasi', data, lang)
    lokasi_cols = COLUMNS['lokasi'][lang]
    header_row(ws, lokasi_cols, lang)
    body(ws, lokasi_rows, lokasi_cols, max(60, 1 + len(lokasi_rows)))

    aktif_dv = DataValidation(type='list', formula1='"TRUE,FALSE"', allow_blank=False)
    ws.add_data_validation(aktif_dv)
    aktif_dv.add('K2:K200')
    page_setup(
        ws, landscape=True,
        print_area=f'A1:{get_column_letter(len(lokasi_cols))}{1 + len(lokasi_rows)}',
    )

    # ------------------------------------------------------------ kamar
    ws = wb.create_sheet(names['kamar'])
    ws.sheet_properties.tabColor = GREEN_MID
    kamar_rows = rows_for('kamar', data, lang)
    kamar_cols = COLUMNS['kamar'][lang]
    header_row(ws, kamar_cols, lang)
    body(ws, kamar_rows, kamar_cols, max(200, 1 + len(kamar_rows)))

    status_dv = DataValidation(
        type='list',
        formula1=f'"{",".join(STATUS_VALUES[lang])}"',
        allow_blank=False,
    )
    ws.add_data_validation(status_dv)
    status_dv.add('G2:G400')

    slug_dv = DataValidation(
        type='list', formula1=f'{names["lokasi"]}!$A$2:$A$50', allow_blank=False
    )
    ws.add_data_validation(slug_dv)
    slug_dv.add('B2:B400')

    tipe_names = sorted(
        {str(row.get('tipe', '')).strip() for row in kamar_rows if str(row.get('tipe', '')).strip()}
    )
    if tipe_names:
        tipe_dv = DataValidation(
            type='list', formula1=f'"{",".join(tipe_names)}"', allow_blank=False
        )
        ws.add_data_validation(tipe_dv)
        tipe_dv.add('E2:E400')

    aktif_dv2 = DataValidation(type='list', formula1='"TRUE,FALSE"', allow_blank=False)
    ws.add_data_validation(aktif_dv2)
    aktif_dv2.add('K2:K400')

    for value, bg, fg in STATUS_COLOURS[lang]:
        ws.conditional_formatting.add(
            'G2:G400',
            CellIsRule(
                operator='equal',
                formula=[f'"{value}"'],
                fill=PatternFill('solid', bgColor=bg),
                font=Font(bold=True, color=fg),
            ),
        )
    page_setup(
        ws, landscape=True,
        print_area=f'A1:{get_column_letter(len(kamar_cols))}{1 + len(kamar_rows)}',
    )

    # ------------------------------------------------------------ denah
    ws = wb.create_sheet(names['denah'])
    ws.sheet_properties.tabColor = GREEN_MID
    denah_rows = rows_for('denah', data, lang)
    denah_cols = COLUMNS['denah'][lang]
    header_row(ws, denah_cols, lang)
    body(ws, denah_rows, denah_cols, max(200, 1 + len(denah_rows)))

    dnh_slug_dv = DataValidation(
        type='list', formula1=f'{names["lokasi"]}!$A$2:$A$50', allow_blank=False
    )
    ws.add_data_validation(dnh_slug_dv)
    dnh_slug_dv.add('A2:A400')

    arah_dv = DataValidation(
        type='list', formula1=f'"{ARAH_VALUES[lang]}"', allow_blank=True
    )
    ws.add_data_validation(arah_dv)
    arah_dv.add('E2:E400')
    page_setup(
        ws, landscape=True,
        print_area=f'A1:{get_column_letter(len(denah_cols))}{1 + len(denah_rows)}',
    )

    # ------------------------------------------------- guide tabs, in front
    build_guide(wb, lang)
    build_summary(wb, lang)
    wb.active = 0
    return wb


def verify(path, data, lang):
    wb = load_workbook(path)
    names = TAB_NAMES[lang]
    for tab in TABS:
        sheet_name = names[tab]
        if sheet_name not in wb.sheetnames:
            raise ValueError(f'{sheet_name}: tab missing from saved file')
        ws = wb[sheet_name]
        cols = COLUMNS[tab][lang]
        headers = [header_name(key, required, lang) for key, required, *_rest in cols]
        actual_header = [ws.cell(row=1, column=i + 1).value for i in range(len(headers))]
        if ['' if v is None else str(v) for v in actual_header] != headers:
            raise ValueError(f'{tab}: header {actual_header!r} != {headers!r}')
        records = rows_for(tab, data, lang)
        for r, record in enumerate(records, start=2):
            for c, (key, _req, _wrap, _width, fmt, _note_id, _note_en) in enumerate(
                cols, start=1
            ):
                cell_value = ws.cell(row=r, column=c).value
                expected = record.get(key, '')
                if fmt in ('0', '0.0000##'):
                    if as_number(cell_value) != as_number(expected):
                        raise ValueError(
                            f'{tab}!{get_column_letter(c)}{r}: {cell_value!r} != {expected!r}'
                        )
                else:
                    got = '' if cell_value is None else str(cell_value)
                    want = '' if expected is None else str(expected)
                    if got != want:
                        raise ValueError(f'{tab}!{get_column_letter(c)}{r}: {got!r} != {want!r}')
        for r in range(2 + len(records), ws.max_row + 1):
            for c in range(1, len(headers) + 1):
                value = ws.cell(row=r, column=c).value
                if value is not None and str(value).strip() != '':
                    raise ValueError(
                        f'{tab}!{get_column_letter(c)}{r}: unexpected value {value!r} after input rows'
                    )
    return wb


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        '--lang', choices=('id', 'en'), default='id',
        help='template language (default: id)',
    )
    parser.add_argument(
        '--data', type=Path, default=None,
        help='JSON with the snapshot.json shape (denah optional)',
    )
    parser.add_argument(
        '--out', type=Path, default=None,
        help='output .xlsx path',
    )
    args = parser.parse_args(argv)
    if args.data is None:
        args.data = (
            ROOT / 'src' / 'data' / 'snapshot.json'
            if args.lang == 'id'
            else ROOT / 'scripts' / 'sample-en.json'
        )
    if args.out is None:
        args.out = (
            ROOT / 'docs' / 'kozy-sheet-template.xlsx'
            if args.lang == 'id'
            else ROOT / 'docs' / 'kozy-sheet-template-en.xlsx'
        )
    data = json.loads(args.data.read_text(encoding='utf-8'))

    wb = build_workbook(data, args.lang)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(args.out)
    print('saved', args.out)

    verify(args.out, data, args.lang)
    print('read-back ok')
    return 0


if __name__ == '__main__':
    sys.exit(main())
