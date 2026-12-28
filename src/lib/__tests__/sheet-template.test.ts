import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkSheet } from '../check-sheet'
import { parseCsv } from '../csv'
import type { SheetTabs, TabResult } from '../check-sheet'

/** Minimal stdlib-only xlsx reader: openpyxl is only installed in the template
 *  venv, while tests must run in CI with plain Node and Python 3. */
const READ_XLSX = String.raw`
import csv, io, json, re, sys, zipfile
import xml.etree.ElementTree as ET

MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ns = {'m': MAIN}

z = zipfile.ZipFile(sys.argv[1])
names = set(z.namelist())
shared = []
if 'xl/sharedStrings.xml' in names:
    root = ET.fromstring(z.read('xl/sharedStrings.xml'))
    for si in root.findall('m:si', ns):
        shared.append(''.join(t.text or '' for t in si.iter(f'{{{MAIN}}}t')))

wb = ET.fromstring(z.read('xl/workbook.xml'))
rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
relmap = {r.attrib['Id']: r.attrib['Target'] for r in rels}

def col_index(ref):
    letters = re.match(r'([A-Z]+)', ref).group(1)
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n

def cell_value(c):
    t = c.attrib.get('t')
    v = c.find('m:v', ns)
    f = c.find('m:f', ns)
    if t == 's' and v is not None and v.text is not None:
        return shared[int(v.text)]
    if t == 'inlineStr':
        is_ = c.find('m:is', ns)
        return '' if is_ is None else ''.join(x.text or '' for x in is_.iter(f'{{{MAIN}}}t'))
    if t == 'b' and v is not None:
        return 'TRUE' if v.text == '1' else 'FALSE'
    if f is not None and (v is None or v.text is None):
        return '=' + (f.text or '')
    return '' if v is None or v.text is None else v.text

out = {}
for sheet in wb.find('m:sheets', ns):
    name = sheet.attrib['name']
    rid = sheet.attrib[f'{{{REL}}}id']
    target = relmap[rid].lstrip('/')
    if not target.startswith('xl/'):
        target = 'xl/' + target
    root = ET.fromstring(z.read(target))
    rows = []
    width = 0
    data = root.find('m:sheetData', ns)
    if data is not None:
        for row in data:
            vals = []
            for c in row.findall('m:c', ns):
                idx = col_index(c.attrib['r'])
                while len(vals) < idx:
                    vals.append('')
                vals[idx - 1] = cell_value(c)
                if idx > width:
                    width = idx
            rows.append(vals)
    rows = [row + [''] * (width - len(row)) for row in rows]
    rows = [row for row in rows if any(cell.strip() for cell in row)]
    buf = io.StringIO()
    csv.writer(buf, lineterminator='\n').writerows(rows)
    out[name] = buf.getvalue()
print(json.dumps(out))
`

interface TemplateSheet {
  lang: 'id' | 'en'
  file: string
  guide: string
  lokasi: string
  kamar: string
  denah: string
}

const TEMPLATES: Array<TemplateSheet> = [
  {
    lang: 'id',
    file: 'docs/kozy-sheet-template.xlsx',
    guide: 'Mulai di sini',
    lokasi: 'lokasi',
    kamar: 'kamar',
    denah: 'denah',
  },
  {
    lang: 'en',
    file: 'docs/kozy-sheet-template-en.xlsx',
    guide: 'Start here',
    lokasi: 'locations',
    kamar: 'rooms',
    denah: 'floor_plan',
  },
]

function readSheets(file: string): Record<string, string> {
  const output = execFileSync(
    'python3',
    ['-c', READ_XLSX, resolve(process.cwd(), file)],
    {
      encoding: 'utf8',
    },
  )
  return JSON.parse(output) as Record<string, string>
}

function tabsOf(
  sheets: Record<string, string>,
  template: TemplateSheet,
): SheetTabs {
  const tab = (name: string): TabResult => ({
    ok: true,
    csv: sheets[name] ?? '',
  })
  return {
    config: tab('config'),
    lokasi: tab(template.lokasi),
    kamar: tab(template.kamar),
    denah: tab(template.denah),
  }
}

function guideText(
  sheets: Record<string, string>,
  template: TemplateSheet,
): string {
  return parseCsv(sheets[template.guide] ?? '')
    .flat()
    .join('\n')
}

describe('Sheet templates', () => {
  it.each(TEMPLATES)(
    '$file passes checkSheet with only placeholder WhatsApp',
    (template) => {
      const sheets = readSheets(template.file)
      const result = checkSheet(tabsOf(sheets, template))
      expect(result.errors).toHaveLength(1)
      expect(result.counts).toEqual({ lokasi: 2, kamar: 27, denah: 7 })
    },
  )

  it.each(TEMPLATES)(
    '$file guide lists all six steps, sharing and the refresh link',
    (template) => {
      const text = guideText(readSheets(template.file), template)
      for (let step = 1; step <= 6; step++) {
        expect(text).toMatch(new RegExp(`(?:^|\\n)${step}\\. `))
      }
      expect(text).toContain(
        'Share > General access > Anyone with the link > Viewer',
      )
      expect(text).toContain('1-2')
      expect(text).toContain('HYPERLINK(')
      expect(text).toContain('/purge?secret=')
      expect(text).not.toContain('docs/sop-client.md')
    },
  )

  it.each(TEMPLATES)('$file data columns are formula-free', (template) => {
    const sheets = readSheets(template.file)
    const tabs = tabsOf(sheets, template)
    for (const result of [tabs.config, tabs.lokasi, tabs.kamar, tabs.denah]) {
      expect(result.ok).toBe(true)
      if (!result.ok) continue
      for (const row of parseCsv(result.csv)) {
        for (const cell of row) expect(cell.startsWith('=')).toBe(false)
      }
    }
  })
})
