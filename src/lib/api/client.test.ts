import { AxiosError, AxiosHeaders } from 'axios'
import { ApiError, messageFromDetail, toApiError } from './client'

function axiosError(status: number | null, data?: unknown, code?: string) {
  const config = { headers: new AxiosHeaders() }
  const response =
    status === null ? undefined : { status, data, statusText: '', headers: {}, config }
  return new AxiosError('boom', code, config, undefined, response)
}

describe('messageFromDetail', () => {
  it('reads FastAPI string and validation details', () => {
    expect(messageFromDetail({ detail: 'No documents indexed.' })).toBe('No documents indexed.')
    expect(messageFromDetail({ detail: [{ msg: 'field required' }, { msg: 'bad type' }] })).toBe(
      'field required; bad type',
    )
    expect(messageFromDetail('oops')).toBeNull()
    expect(messageFromDetail({ other: 1 })).toBeNull()
  })
})

describe('toApiError', () => {
  it('surfaces the backend message and status', () => {
    const e = toApiError(axiosError(400, { detail: 'Upload documents first.' }))
    expect(e).toBeInstanceOf(ApiError)
    expect(e.message).toBe('Upload documents first.')
    expect(e.status).toBe(400)
  })

  it('explains network failures', () => {
    expect(toApiError(axiosError(null)).message).toMatch(/cannot reach the server/i)
  })

  it('explains oversize uploads and timeouts', () => {
    expect(toApiError(axiosError(413)).message).toMatch(/too large/i)
    expect(toApiError(axiosError(504)).message).toMatch(/too long/i)
  })

  it('falls back to the status code when there is no detail', () => {
    expect(toApiError(axiosError(500, '<html>')).message).toBe('Request failed (500)')
  })

  it('passes ApiErrors through and wraps plain errors', () => {
    const original = new ApiError('kept', 418)
    expect(toApiError(original)).toBe(original)
    expect(toApiError(new Error('plain')).message).toBe('plain')
  })
})
