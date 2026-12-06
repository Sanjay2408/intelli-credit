'use client'

import {
  CheckCircle2,
  File as FileIcon,
  FileImage,
  FileJson,
  FileSpreadsheet,
  FileText,
  Loader2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { ACCEPTED_TYPES, fileExt } from '@/lib/extract'
import type { DocumentMeta } from '@/lib/store/session-store'

function iconFor(name: string) {
  const ext = fileExt(name)
  if (['xlsx', 'xls', 'xlsm', 'csv', 'tsv'].includes(ext)) return FileSpreadsheet
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return FileImage
  if (ext === 'json') return FileJson
  if (['pdf', 'docx', 'txt', 'md'].includes(ext)) return FileText
  return FileIcon
}

interface UploadPanelProps {
  documents: DocumentMeta[]
  status: string | null
  error?: string
  onFiles: (files: File[]) => void
  onRemove: (filename: string) => void
}

export function UploadPanel({ documents, status, error, onFiles, onRemove }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const uploading = status !== null

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (!uploading) onFiles(Array.from(e.dataTransfer.files))
  }

  return (
    <div className="space-y-4">
      {/* A real <button> so the dropzone works with keyboard and screen readers. */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={uploading}
        aria-describedby="upload-help"
        className={cn(
          'w-full rounded-card border-2 border-dashed bg-surface-card px-6 py-12 text-center shadow-card transition-colors',
          dragging ? 'border-accent bg-accent-soft' : 'border-ink/15 hover:border-accent/60',
          error && 'border-risk-high-line',
        )}
      >
        <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent-soft">
          {uploading ? (
            <Loader2 className="size-6 animate-spin text-accent" aria-hidden />
          ) : (
            <UploadCloud className="size-6 text-accent" aria-hidden />
          )}
        </span>
        <span className="block font-semibold" aria-live="polite">
          {status ?? 'Drop files here or click to browse'}
        </span>
        <span id="upload-help" className="mt-2 block text-xs text-ink-faint">
          PDF · XLSX · CSV · DOCX · TXT · MD · JSON · PNG/JPG (OCR). Large PDFs and sheets are read
          in your browser.
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES}
        className="sr-only"
        tabIndex={-1}
        aria-label="Upload financial documents"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      {error && <p className="text-xs text-risk-high">{error}</p>}

      {documents.length > 0 && (
        <Card className="p-4">
          <h2 className="sr-only">Uploaded documents</h2>
          <ul className="space-y-2">
            {documents.map((d) => {
              const Icon = iconFor(d.filename)
              return (
                <li
                  key={d.filename}
                  className="flex items-center gap-3 rounded-xl bg-ink/[0.03] px-3.5 py-2.5"
                >
                  <Icon className="size-[18px] shrink-0 text-accent" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{d.filename}</div>
                    <div className="text-[11px] text-ink-faint">
                      {d.doc_type_label} · {d.num_chunks} chunks indexed
                    </div>
                  </div>
                  <CheckCircle2 className="size-4 shrink-0 text-risk-low" aria-label="Indexed" />
                  <button
                    type="button"
                    onClick={() => onRemove(d.filename)}
                    aria-label={`Remove ${d.filename}`}
                    className="rounded-full p-1 text-ink-faint transition-colors hover:text-risk-high"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </div>
  )
}
