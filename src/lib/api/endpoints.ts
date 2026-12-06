import { http, post } from './client'
import type {
  Assessment,
  AssessRequest,
  CamSection,
  Chunk,
  ExtractedForm,
  GstValidation,
  ProcessedDocument,
  QueryResponse,
  Research,
  Swot,
  Verification,
} from './types'

export async function processDocument(file: File, docType = 'auto') {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('doc_type', docType)
  const res = await http.post<ProcessedDocument>('/documents/process', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const processText = (filename: string, text: string, docType = 'auto') =>
  post<ProcessedDocument>('/documents/process-text', { filename, text, doc_type: docType })

export const verifyIdentity = (companyName: string, pan = '', gstin = '') =>
  post<Verification>('/verify', { company_name: companyName, pan, gstin })

export const queryDocuments = (question: string, chunks: Chunk[]) =>
  post<QueryResponse>('/query', { question, chunks })

export const extractForm = (chunks: Chunk[]) => post<ExtractedForm>('/assess/extract-form', { chunks })

export const runAssessment = (payload: AssessRequest) => post<Assessment>('/assess', payload)

export const runSwot = (companyName: string, sector: string, chunks: Chunk[]) =>
  post<Swot>('/swot', { company_name: companyName, sector, chunks })

export const validateGst = (chunks: Chunk[], companyName: string) =>
  post<GstValidation>('/gst/validate', { chunks, company_name: companyName })

export const runResearch = (companyName: string, sector: string, query = '') =>
  post<Research>('/research', { company_name: companyName, sector, query })

export const generateCam = (
  companyName: string,
  sector: string,
  assessment: Assessment,
  chunks: Chunk[],
) =>
  post<{ sections: CamSection[] }>('/cam/generate', {
    company_name: companyName,
    sector,
    assessment,
    chunks,
  })

export async function fetchCamDocx(
  companyName: string,
  sector: string,
  assessment: Assessment,
  chunks: Chunk[],
): Promise<Blob> {
  const res = await http.post<Blob>(
    '/cam/docx',
    { company_name: companyName, sector, assessment, chunks },
    { responseType: 'blob' },
  )
  return res.data
}
