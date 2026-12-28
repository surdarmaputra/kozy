import { formatProblem } from '#/lib/check-sheet'
import type { PurgeDiagnostics, PurgeStatus } from '#/lib/catalog'
import type { Locale } from './locale'

type StatusText = { heading: string; detail: string }

export type PurgeText = {
  title: string
  status: Record<PurgeStatus, StatusText>
  labels: {
    source: string
    counts: string
    language: string
    currency: string
  }
  sourceLabel: Record<PurgeDiagnostics['source'], string>
  countSummary: (lokasi: number, kamar: number) => string
  languageName: Record<Locale, string>
  problemsHeading: string
  noProblems: string
  optionalHeading: string
  copy: string
  copied: string
  openSite: string
}

export const purgeText: Record<Locale, PurgeText> = {
  id: {
    title: 'Perbarui website',
    status: {
      disabled: {
        heading: 'Fitur perbarui belum diaktifkan',
        detail:
          'Variabel PURGE_SECRET masih kosong di pengaturan hosting. Minta developer mengisinya sekali, setelah itu halaman ini berfungsi.',
      },
      forbidden: {
        heading: 'Secret salah',
        detail:
          'Buka lagi dari bookmark yang diberikan saat serah terima, jangan diketik manual.',
      },
      unreadable: {
        heading: 'Cache dibersihkan, tetapi Sheet tidak bisa dibaca',
        detail:
          'Pembersihan berhasil. Belum ada salinan tersimpan sebagai cadangan, jadi pengunjung sementara melihat halaman tidak tersedia. Periksa lagi File > Share > Anyone with the link, Viewer, lalu buka tautan ini sekali lagi.',
      },
      updated: {
        heading: 'Website sudah diperbarui',
        detail:
          'Buka halaman lokasi lalu tarik ke bawah untuk menyegarkan. Perubahannya terlihat dalam waktu satu menit.',
      },
    },
    labels: {
      source: 'Sumber data',
      counts: 'Terbaca',
      language: 'Bahasa utama',
      currency: 'Mata uang',
    },
    sourceLabel: {
      sheet: 'Google Sheet (langsung)',
      cache: 'Salinan tersimpan, Sheet tidak terjangkau',
      seed: 'Data contoh, SHEET_ID belum diisi',
    },
    countSummary: (lokasi, kamar) => `${lokasi} lokasi, ${kamar} kamar`,
    languageName: { id: 'Bahasa Indonesia', en: 'English' },
    problemsHeading: 'Masalah di Sheet',
    noProblems: 'Tidak ada masalah di Sheet',
    optionalHeading: 'Tidak wajib',
    copy: 'Salin hasil',
    copied: 'Tersalin',
    openSite: 'Buka website',
  },
  en: {
    title: 'Refresh website',
    status: {
      disabled: {
        heading: 'Refresh is not enabled yet',
        detail:
          'PURGE_SECRET is still empty in the hosting settings. Ask the developer to fill it once, then this page will work.',
      },
      forbidden: {
        heading: 'Wrong secret',
        detail:
          'Open this page again from the bookmark shared at handover, do not type it by hand.',
      },
      unreadable: {
        heading: 'Cache cleared, but the Sheet could not be read',
        detail:
          'Clearing worked. There is no saved copy yet, so visitors see the unavailable page for now. Check File > Share > Anyone with the link, Viewer, then open this link once more.',
      },
      updated: {
        heading: 'Website updated',
        detail:
          'Open a location page and pull down to refresh. Changes show up within a minute.',
      },
    },
    labels: {
      source: 'Data source',
      counts: 'Read',
      language: 'Main language',
      currency: 'Currency',
    },
    sourceLabel: {
      sheet: 'Google Sheet (live)',
      cache: 'Saved copy, Sheet unreachable',
      seed: 'Sample data, SHEET_ID is not set',
    },
    countSummary: (lokasi, kamar) =>
      `${lokasi} ${lokasi === 1 ? 'location' : 'locations'}, ${kamar} ${
        kamar === 1 ? 'room' : 'rooms'
      }`,
    languageName: { id: 'Bahasa Indonesia', en: 'English' },
    problemsHeading: 'Problems in the Sheet',
    noProblems: 'No problems found in the Sheet',
    optionalHeading: 'Optional',
    copy: 'Copy result',
    copied: 'Copied',
    openSite: 'Open website',
  },
}

export function purgeCopyText(
  diagnostics: PurgeDiagnostics,
  locale: Locale,
): string {
  const text = purgeText[locale]
  const lines = [
    text.status.updated.heading,
    text.status.updated.detail,
    '',
    `${text.labels.source}: ${text.sourceLabel[diagnostics.source]}`,
    `${text.labels.counts}: ${text.countSummary(
      diagnostics.lokasi,
      diagnostics.kamar,
    )}`,
    `${text.labels.language}: ${text.languageName[diagnostics.bahasa]}`,
    `${text.labels.currency}: ${diagnostics.mata_uang}`,
    '',
  ]

  if (diagnostics.problems.length === 0) {
    lines.push(text.noProblems)
  } else {
    lines.push(text.problemsHeading)
    diagnostics.problems.forEach((problem, index) => {
      lines.push(`${index + 1}. ${formatProblem(problem, locale)}`)
    })
  }

  if (diagnostics.notes.length > 0) {
    lines.push('', text.optionalHeading)
    for (const note of diagnostics.notes) {
      lines.push(`- ${formatProblem(note, locale)}`)
    }
  }

  return lines.join('\n')
}
