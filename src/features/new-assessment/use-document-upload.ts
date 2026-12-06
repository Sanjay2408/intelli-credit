'use client'

import { useState } from 'react'
import { toApiError } from '@/lib/api/client'
import { processDocument, processText } from '@/lib/api/endpoints'
import type { ProcessedDocument } from '@/lib/api/types'
import { extractTextInBrowser, uploadRoute } from '@/lib/extract'
import { actions } from '@/lib/store/session-store'
import { useSetSession } from '@/lib/store/session-context'

export interface UploadResult {
  processed: ProcessedDocument[]
  errors: string[]
}

/**
 * Uploads files one by one. Small files go to the server as-is; large PDFs and
 * spreadsheets are read in the browser and sent as text. Failures are collected
 * per file so one bad file does not block the rest.
 */
export function useDocumentUpload() {
  const setSession = useSetSession()
  const [status, setStatus] = useState<string | null>(null)

  async function upload(files: File[]): Promise<UploadResult> {
    const result: UploadResult = { processed: [], errors: [] }
    for (const file of files) {
      try {
        const route = uploadRoute(file)
        let res: ProcessedDocument
        if (route === 'too-large') {
          throw new Error(
            'Over 4 MB and cannot be read in the browser. Save it as PDF or TXT first.',
          )
        } else if (route === 'browser') {
          setStatus(
            `Reading ${file.name} in your browser (${(file.size / 1048576).toFixed(1)} MB)…`,
          )
          const text = await extractTextInBrowser(file)
          setStatus(`Indexing ${file.name}…`)
          res = await processText(file.name, text)
        } else {
          setStatus(`Processing ${file.name}…`)
          res = await processDocument(file)
        }
        setSession((s) =>
          actions.addDocument(
            s,
            {
              filename: res.filename,
              doc_type_label: res.doc_type_label,
              num_chunks: res.num_chunks,
              company_name: res.company_name,
            },
            res.chunks,
            res.pans ?? [],
            res.gstins ?? [],
          ),
        )
        result.processed.push(res)
      } catch (e) {
        result.errors.push(`${file.name}: ${toApiError(e).message}`)
      }
    }
    setStatus(null)
    return result
  }

  return { upload, status, uploading: status !== null }
}
