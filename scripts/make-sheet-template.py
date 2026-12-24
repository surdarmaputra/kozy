"""Regenerates docs/kozy-sheet-template.xlsx from the dev seed or a --data file.

    python3 scripts/make-sheet-template.py [--data path.json] [--out path.xlsx]

Defaults: src/data/snapshot.json -> docs/kozy-sheet-template.xlsx. The JSON has
the shape of snapshot.json; `denah` may be missing. Run it whenever a column or
a sample changes, or to pre-fill the template with another kost's data. After
saving, the file is reopened and the script exits non-zero unless every data
tab's header and rows equal the input records.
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

F = 'Plus Jakarta Sans'
thin = Side(style='thin', color=LINE)
box = Border(left=thin, right=thin, top=thin, bottom=thin)

# (name, required, wrap, width, format, note). format: '@' text, '0' whole
# number, '0.0000##' coordinate, 'locked' text in the greyed non-editable col.
CONFIG_COLS = [
    (
        'key', True, False, 22, 'locked',
        'WAJIB · Jangan diubah. Nama kunci yang dibaca website. Contoh: brand',
    ),
    (
        'value', True, True, 96, '@',
        'WAJIB · Isi nilainya sesuai kunci. Contoh: Kozy Bali, atau nomor WA '
        '6281234567890 tanpa + dan tanpa spasi.',
    ),
]

LOKASI_COLS = [
    (
        'slug', True, False, 16, '@',
        'WAJIB · Alamat halaman, huruf kecil tanpa spasi. Contoh: canggu',
    ),
    (
        'nama', True, False, 24, '@',
        'WAJIB · Nama lokasi yang tampil di website. Contoh: Kozy Canggu',
    ),
    (
        'alamat', True, True, 44, '@',
        'WAJIB · Alamat lengkap lokasi. '
        'Contoh: Jl. Pantai Berawa No. 88, Canggu',
    ),
    (
        'gmaps_url', False, True, 34, '@',
        'Opsional · Tautan Google Maps untuk tombol rute. '
        'Contoh: https://maps.google.com/?q=-8.6478,115.1385',
    ),
    (
        'lat', False, False, 10, '0.0000##',
        'Opsional · Lintang peta, angka dengan 4 desimal. Contoh: -8.6478',
    ),
    (
        'lng', False, False, 10, '0.0000##',
        'Opsional · Bujur peta, angka dengan 4 desimal. Contoh: 115.1385',
    ),
    (
        'deskripsi', False, True, 62, '@',
        'Opsional · Dua sampai tiga kalimat tentang lokasi. '
        'Contoh: Jalan kaki sepuluh menit ke Pantai Berawa.',
    ),
    (
        'fasilitas', False, True, 46, '@',
        'Opsional · Fasilitas bersama, dipisah koma. '
        'Contoh: Wi-Fi, Dapur bersama, Parkir motor',
    ),
    (
        'nomor_wa', False, False, 16, '@',
        'Opsional · Nomor WA lokasi, tanpa + dan tanpa spasi. '
        'Contoh: 6281234567890. Kosongkan untuk memakai wa_default di tab config.',
    ),
    (
        'foto_urls', False, True, 52, '@',
        'Opsional · Link foto dipisah koma, foto pertama jadi foto utama. '
        'Contoh: https://drive.google.com/...',
    ),
    (
        'aktif', True, False, 9, '@',
        'WAJIB · TRUE untuk tampil di website, FALSE untuk menyembunyikan '
        'tanpa menghapus baris. Contoh: TRUE',
    ),
]

KAMAR_COLS = [
    (
        'kode', True, False, 10, '@',
        'WAJIB · Kode kamar, tampil di denah kamar. Contoh: A1',
    ),
    (
        'lokasi_slug', True, False, 17, '@',
        'WAJIB · Pilih dari dropdown. Harus sama persis dengan slug di tab '
        'lokasi. Contoh: canggu',
    ),
    (
        'lantai', True, False, 9, '0',
        'WAJIB · Nomor lantai, angka bulat. Contoh: 1',
    ),
    (
        'luas_m2', True, False, 10, '0',
        'WAJIB · Luas kamar dalam meter persegi, angka saja. Contoh: 12',
    ),
    (
        'tipe', True, False, 16, '@',
        'WAJIB · Nama tipe kamar, pilih dari dropdown. Tulis sama persis untuk '
        'kamar setipe. Contoh: Standard',
    ),
    (
        'harga_bulanan', True, False, 16, '0',
        'WAJIB · Harga sewa per bulan, angka saja tanpa Rp dan tanpa titik. '
        'Contoh: 1250000',
    ),
    (
        'status', True, False, 14, '@',
        'WAJIB · Pilih dari dropdown: kosong, dibooking, atau terisi. '
        'Contoh: kosong',
    ),
    (
        'fasilitas', False, True, 54, '@',
        'Opsional · Fasilitas kamar, dipisah koma. '
        'Contoh: AC, Kasur 160x200, Kamar mandi dalam',
    ),
    (
        'foto_urls', False, True, 46, '@',
        'Opsional · Link foto dipisah koma, foto pertama jadi foto utama. '
        'Contoh: https://drive.google.com/...',
    ),
    (
        'catatan', False, True, 34, '@',
        'Opsional · Satu kalimat, boleh kosong. Tampil saat kamar diketuk. '
        'Contoh: Ditahan sampai 18 September',
    ),
    (
        'aktif', True, False, 9, '@',
        'WAJIB · TRUE untuk tampil di website, FALSE untuk menyembunyikan '
        'tanpa menghapus baris. Contoh: TRUE',
    ),
]

DENAH_COLS = [
    (
        'lokasi_slug', True, False, 16, '@',
        'WAJIB · Pilih dari dropdown. Harus sama persis dengan slug di tab '
        'lokasi. Contoh: canggu',
    ),
    (
        'lantai', True, False, 9, '0',
        'WAJIB · Nomor lantai, sama dengan kolom lantai di tab kamar. '
        'Contoh: 1',
    ),
    (
        'baris', True, False, 9, '0',
        'WAJIB · Urutan baris denah, 1 paling depan. Contoh: 2',
    ),
    (
        'sel', True, True, 64, '@',
        'WAJIB · Isi kotak dari kiri ke kanan, dipisah koma. Kode kamar, atau '
        'pintu, tangga, lift, lorong, titik (.) untuk kotak kosong, atau teks '
        'bebas. Contoh: A1, A2, lorong, A3',
    ),
    (
        'arah', False, False, 12, '@',
        'Opsional · Arah mata angin di salah satu baris lantai: utara, '
        'selatan, timur, atau barat. Contoh: utara',
    ),
]

TABS = (
    ('config', CONFIG_COLS),
    ('lokasi', LOKASI_COLS),
    ('kamar', KAMAR_COLS),
    ('denah', DENAH_COLS),
)

NUMERIC_FORMATS = {
    name: fmt
    for _tab, cols in TABS
    for name, _required, _wrap, _width, fmt, _note in cols
    if fmt in ('0', '0.0000##')
}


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


def header_row(ws, cols, row=1):
    for col, (name, required, _wrap, width, _fmt, note) in enumerate(cols, start=1):
        cell = ws.cell(row=row, column=col, value=name)
        cell.font = Font(name=F, size=10, bold=True, color=WHITE)
        cell.fill = PatternFill('solid', fgColor=GREEN if required else GREEN_MID)
        cell.alignment = Alignment(horizontal='left', vertical='center')
        cell.border = box
        cell.comment = Comment(note, 'Kozy', width=320, height=130)
        ws.column_dimensions[get_column_letter(col)].width = width
    ws.row_dimensions[row].height = 26
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


def body(ws, rows, cols, limit):
    for r in range(2, limit + 1):
        record = rows[r - 2] if r - 2 < len(rows) else None
        zebra = r % 2 == 1
        for c, (name, _required, wrap, _width, fmt, _note) in enumerate(cols, start=1):
            if record is None:
                value = None
            elif fmt in ('0', '0.0000##'):
                value = parse_number(record.get(name), name)
            else:
                raw = record.get(name, '')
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


def build_guide(wb):
    ws = wb.create_sheet('Mulai di sini', 0)
    ws.sheet_properties.tabColor = AMBER
    ws.sheet_view.showGridLines = False
    ws.column_dimensions['A'].width = 76

    put(ws, 1, 1, 'Mulai di sini', size=18, bold=True, color=GREEN, wrap=False, height=30)
    put(
        ws, 2, 1,
        'Panduan singkat mengisi Sheet Kozy. Website membaca file ini langsung, tanpa aplikasi lain.',
        size=11, color=GREEN_MID,
    )

    r = 4
    r = section(ws, r, '🧭 Cara kerja')
    for text in (
        '1. Isi data di tab config, lokasi, dan kamar. Tab denah opsional.',
        '2. Setiap ada kamar berubah, pilih statusnya di tab kamar: kosong, dibooking, atau terisi.',
        '3. Buka link Perbarui website di bawah, atau tunggu 1-2 menit. Perubahan muncul sendiri.',
        '4. Buka website lalu tarik layar ke bawah untuk melihat data terbaru.',
    ):
        put(ws, r, 1, text, size=11)
        r += 1
    r += 1

    r = section(ws, r, '✏️ Yang boleh diubah')
    for text in (
        '- Isi baris di tab config, lokasi, kamar, dan denah, termasuk menambah baris baru.',
        '- Status kamar, harga, luas, lantai, tipe, fasilitas, foto, catatan, dan nomor WA.',
        '- Kolom value di tab config.',
    ):
        put(ws, r, 1, text, size=11)
        r += 1
    r += 1

    r = section(ws, r, '🔒 Yang jangan diubah')
    for text in (
        '- Baris 1 setiap tab: nama kolom dipakai website untuk membaca data.',
        '- Nama tab: config, lokasi, kamar, denah. Huruf kecil dan persis.',
        '- Kolom key di tab config: hanya nilai di kolom value yang boleh diubah.',
        '- Sharing file: tetap Anyone with the link, Viewer. Kalau dicabut, website tidak bisa membaca data.',
        '- Untuk menyembunyikan lokasi atau kamar, isi aktif = FALSE. Jangan hapus barisnya.',
    ):
        put(ws, r, 1, text, size=11)
        r += 1
    r += 1

    r = section(ws, r, '🎨 Arti warna')
    for text, bg, fg in (
        ('Hijau tua = nama kolom wajib di baris 1', GREEN, WHITE),
        ('Hijau muda = nama kolom opsional di baris 1', GREEN_MID, WHITE),
        ('Krem = sel yang boleh diubah', CREAM, INK),
        ('Hijau pucat = sel yang hanya dibaca, terisi otomatis di tab Ringkasan', PALE, INK),
        ('Abu-abu = sel yang terkunci, jangan diubah. Contoh: kolom key di tab config', GREY, INK),
    ):
        put(ws, r, 1, text, size=11, color=fg, fill=bg, wrap=False, height=22)
        r += 1
    r += 1

    r = section(ws, r, '🔄 Perbarui website')
    put(ws, r, 1, 'https://namawebsite.com/purge?secret=GANTI_INI', size=11, bold=True)
    r += 1
    put(
        ws, r, 1,
        'Ganti namawebsite dan GANTI_INI dengan alamat serta rahasia dari developer, lalu simpan sebagai bookmark. Tanpa link ini, perubahan muncul sendiri dalam 1-2 menit.',
        size=11,
    )
    r += 1
    r += 1

    r = section(ws, r, '🛟 Kalau ada yang aneh')
    for text in (
        '- Buka link Perbarui website. Halaman itu menyebut sumber data, jumlah baris terbaca, dan baris yang dilewati.',
        '- Pastikan sharing masih Anyone with the link, Viewer dan nama tab tidak berubah.',
        '- Website memakai data terakhir yang tersimpan kalau Sheet bermasalah, jadi halaman tidak pernah kosong.',
    ):
        put(ws, r, 1, text, size=11)
        r += 1
    put(ws, r, 1, 'Langkah lengkap ada di docs/sop-client.md.', size=10, color=MUTED)
    last_row = r

    page_setup(ws, landscape=False, print_area=f'A1:A{last_row}')
    return ws


def build_summary(wb):
    ws = wb.create_sheet('🔒 Ringkasan', 1)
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
    ws.cell(row=1, column=1, value='🔒 Hanya dibaca · terisi otomatis')
    ws.merge_cells('A1:E1')

    band(3, GREEN, size=10, bold=True, color=WHITE, height=22)
    for col, label in enumerate(('Total kamar', 'Kosong', 'Dibooking', 'Terisi'), start=1):
        ws.cell(row=3, column=col, value=label)

    active = 'UPPER(kamar!$K$2:$K$400&"")<>"FALSE"'
    rooms = 'kamar!$A$2:$A$400<>""'
    band(4, PALE, size=15, bold=True, color=GREEN, height=30)
    ws.cell(row=4, column=1, value=f'=SUMPRODUCT(({rooms})*({active}))')
    for col, status in ((2, 'kosong'), (3, 'dibooking'), (4, 'terisi')):
        ws.cell(
            row=4, column=col,
            value=f'=SUMPRODUCT(({rooms})*(kamar!$G$2:$G$400="{status}")*({active}))',
        )
    for col in range(1, 5):
        ws.cell(row=4, column=col).number_format = '0'
    ws.row_dimensions[5].height = 8

    band(6, GREEN, size=10, bold=True, color=WHITE, height=22)
    for col, label in enumerate(('Lokasi', 'Kosong', 'Dibooking', 'Terisi', 'Harga terendah'), start=1):
        ws.cell(row=6, column=col, value=label)

    for offset in range(20):
        r = 7 + offset
        lok_row = 2 + offset
        band(r, PALE if r % 2 == 1 else WHITE, size=10)
        ws.cell(row=r, column=1, value=f'=IF(lokasi!$A{lok_row}="","",lokasi!$B{lok_row})')
        for col, status in ((2, 'kosong'), (3, 'dibooking'), (4, 'terisi')):
            ws.cell(
                row=r, column=col,
                value=(
                    f'=IF(lokasi!$A{lok_row}="","",SUMPRODUCT('
                    f'(kamar!$B$2:$B$400=lokasi!$A{lok_row})*'
                    f'(kamar!$G$2:$G$400="{status}")*({active})))'
                ),
            )
            ws.cell(row=r, column=col).number_format = '0'
        ws.cell(
            row=r, column=5,
            value=(
                f'=IF(lokasi!$A{lok_row}="","",IF(B{r}=0,"-",SUMPRODUCT(MIN(IF('
                f'(kamar!$B$2:$B$400=lokasi!$A{lok_row})*'
                f'(kamar!$G$2:$G$400="kosong")*({active}),kamar!$F$2:$F$400)))))'
            ),
        )
        price = ws.cell(row=r, column=5)
        price.number_format = '#,##0'
        price.alignment = Alignment(vertical='center', horizontal='right')

    page_setup(ws, landscape=False, print_area='A1:E26')
    return ws


def build_workbook(data):
    wb = Workbook()
    wb.calculation.fullCalcOnLoad = True

    # ------------------------------------------------------------ config
    ws = wb.active
    ws.title = 'config'
    ws.sheet_properties.tabColor = GREEN_MID
    config_rows = data.get('config', [])
    header_row(ws, CONFIG_COLS)
    body(ws, config_rows, CONFIG_COLS, max(1 + len(config_rows), 2))
    page_setup(ws, landscape=True, print_area=f'A1:B{1 + len(config_rows)}')

    # ------------------------------------------------------------ lokasi
    ws = wb.create_sheet('lokasi')
    ws.sheet_properties.tabColor = GREEN_MID
    lokasi_rows = data.get('lokasi', [])
    header_row(ws, LOKASI_COLS)
    body(ws, lokasi_rows, LOKASI_COLS, max(60, 1 + len(lokasi_rows)))

    aktif_dv = DataValidation(type='list', formula1='"TRUE,FALSE"', allow_blank=False)
    ws.add_data_validation(aktif_dv)
    aktif_dv.add('K2:K200')
    page_setup(ws, landscape=True, print_area=f'A1:K{1 + len(lokasi_rows)}')

    # ------------------------------------------------------------ kamar
    ws = wb.create_sheet('kamar')
    ws.sheet_properties.tabColor = GREEN_MID
    kamar_rows = data.get('kamar', [])
    header_row(ws, KAMAR_COLS)
    body(ws, kamar_rows, KAMAR_COLS, max(200, 1 + len(kamar_rows)))

    status_dv = DataValidation(
        type='list', formula1='"kosong,dibooking,terisi"', allow_blank=False
    )
    ws.add_data_validation(status_dv)
    status_dv.add('G2:G400')

    slug_dv = DataValidation(type='list', formula1='lokasi!$A$2:$A$50', allow_blank=False)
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

    for value, bg, fg in (
        ('kosong', KOSONG_BG, KOSONG_FG),
        ('dibooking', BOOK_BG, BOOK_FG),
        ('terisi', ISI_BG, ISI_FG),
    ):
        ws.conditional_formatting.add(
            'G2:G400',
            CellIsRule(
                operator='equal',
                formula=[f'"{value}"'],
                fill=PatternFill('solid', bgColor=bg),
                font=Font(bold=True, color=fg),
            ),
        )
    page_setup(ws, landscape=True, print_area=f'A1:K{1 + len(kamar_rows)}')

    # ------------------------------------------------------------ denah
    ws = wb.create_sheet('denah')
    ws.sheet_properties.tabColor = GREEN_MID
    denah_rows = data.get('denah') or []
    header_row(ws, DENAH_COLS)
    body(ws, denah_rows, DENAH_COLS, max(200, 1 + len(denah_rows)))

    dnh_slug_dv = DataValidation(
        type='list', formula1='lokasi!$A$2:$A$50', allow_blank=False
    )
    ws.add_data_validation(dnh_slug_dv)
    dnh_slug_dv.add('A2:A400')

    arah_dv = DataValidation(
        type='list', formula1='"utara,selatan,timur,barat"', allow_blank=True
    )
    ws.add_data_validation(arah_dv)
    arah_dv.add('E2:E400')
    page_setup(ws, landscape=True, print_area=f'A1:E{1 + len(denah_rows)}')

    # ------------------------------------------------- guide tabs, in front
    build_guide(wb)
    build_summary(wb)
    wb.active = 0
    return wb


def verify(path, data):
    wb = load_workbook(path)
    for tab, cols in TABS:
        if tab not in wb.sheetnames:
            raise ValueError(f'{tab}: tab missing from saved file')
        ws = wb[tab]
        headers = [c[0] for c in cols]
        actual_header = [ws.cell(row=1, column=i + 1).value for i in range(len(headers))]
        if ['' if v is None else str(v) for v in actual_header] != headers:
            raise ValueError(f'{tab}: header {actual_header!r} != {headers!r}')
        records = data.get(tab) or []
        for r, record in enumerate(records, start=2):
            for c, (name, _req, _wrap, _width, fmt, _note) in enumerate(cols, start=1):
                cell_value = ws.cell(row=r, column=c).value
                expected = record.get(name, '')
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
        '--data', type=Path, default=ROOT / 'src' / 'data' / 'snapshot.json',
        help='JSON with the snapshot.json shape (denah optional)',
    )
    parser.add_argument(
        '--out', type=Path, default=ROOT / 'docs' / 'kozy-sheet-template.xlsx',
        help='output .xlsx path',
    )
    args = parser.parse_args(argv)
    data = json.loads(args.data.read_text(encoding='utf-8'))

    wb = build_workbook(data)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(args.out)
    print('saved', args.out)

    verify(args.out, data)
    print('read-back ok')
    return 0


if __name__ == '__main__':
    sys.exit(main())
