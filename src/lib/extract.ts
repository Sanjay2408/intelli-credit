// Client-side text extraction. Vercel functions reject request bodies over
// ~4.5 MB, so large files are read in the browser and only their text is sent.

const TEXT_EXTS = ['txt', 'md', 'log', 'text', 'json', 'csv', 'tsv']
const SHEET_EXTS = ['xlsx', 'xlsm', 'xls']
export const CLIENT_EXTRACT_EXTS = ['pdf', ...SHEET_EXTS, ...TEXT_EXTS]

/** Raw uploads above this go through browser extraction instead. */
export const SERVER_UPLOAD_LIMIT = 3.8 * 1024 * 1024

export const ACCEPTED_TYPES =
  '.pdf,.csv,.tsv,.txt,.md,.json,.xlsx,.xlsm,.xls,.docx,.png,.jpg,.jpeg,.webp'

export function fileExt(name: string): string {
  const i = name.lastIndexOf('.')
  return i === -1 ? '' : name.slice(i + 1).toLowerCase()
}

export type UploadRoute = 'server' | 'browser' | 'too-large'

/** Decides how a file reaches the backend. Pure, so it is unit tested. */
export function uploadRoute(file: { name: string; size: number }): UploadRoute {
  if (file.size <= SERVER_UPLOAD_LIMIT) return 'server'
  return CLIENT_EXTRACT_EXTS.includes(fileExt(file.name)) ? 'browser' : 'too-large'
}

async function extractPdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
  const pages: string[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent()
    pages.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '))
  }
  return pages.join('\n\n')
}

async function extractSheet(file: File): Promise<string> {
  const XLSX = await import('xlsx')
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' })
  return wb.SheetNames.flatMap((name) => {
    const sheet = wb.Sheets[name]
    return sheet ? [`## Sheet: ${name}`, XLSX.utils.sheet_to_csv(sheet)] : []
  }).join('\n')
}

export async function extractTextInBrowser(file: File): Promise<string> {
  const ext = fileExt(file.name)
  if (ext === 'pdf') return extractPdf(file)
  if (SHEET_EXTS.includes(ext)) return extractSheet(file)
  if (TEXT_EXTS.includes(ext)) return file.text()
  throw new Error(`Cannot extract .${ext} files in the browser`)
}
