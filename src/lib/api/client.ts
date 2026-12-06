import axios, { AxiosError } from 'axios'
import { logger } from '@/lib/logger'

/** One error type for every failed request, so screens only handle `message`. */
export class ApiError extends Error {
  readonly status: number | undefined

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** FastAPI sends `{ detail: string }`, or `{ detail: [{ msg }] }` on validation errors. */
export function messageFromDetail(data: unknown): string | null {
  if (!data || typeof data !== 'object' || !('detail' in data)) return null
  const detail = (data as { detail: unknown }).detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const msgs = detail
      .map((d) => (d && typeof d === 'object' && 'msg' in d ? String(d.msg) : null))
      .filter(Boolean)
    if (msgs.length) return msgs.join('; ')
  }
  return null
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof AxiosError) {
    const status = error.response?.status
    if (!error.response) {
      return new ApiError('Cannot reach the server. Check your connection and try again.')
    }
    if (status === 413) {
      return new ApiError('That file is too large to upload directly. Try a PDF, XLSX or TXT copy.', status)
    }
    if (status === 504 || error.code === 'ECONNABORTED') {
      return new ApiError('The analysis took too long. Try again, or with fewer documents.', status)
    }
    return new ApiError(
      messageFromDetail(error.response.data) ?? `Request failed (${status ?? 'unknown'})`,
      status,
    )
  }
  return new ApiError(error instanceof Error ? error.message : 'Something went wrong')
}

export const http = axios.create({
  baseURL: '/api',
  timeout: 90_000, // LLM calls are slow; the serverless function caps at 60s
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.response.use(
  (res) => res,
  (error: unknown) => {
    const apiError = toApiError(error)
    logger.warn('api request failed', {
      url: error instanceof AxiosError ? error.config?.url : undefined,
      status: apiError.status,
      message: apiError.message,
    })
    return Promise.reject(apiError)
  },
)

export async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await http.post<T>(path, body)
  return res.data
}
