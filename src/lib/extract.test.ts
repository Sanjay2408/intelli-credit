import { fileExt, SERVER_UPLOAD_LIMIT, uploadRoute } from './extract'

describe('fileExt', () => {
  it('lowercases the last extension', () => {
    expect(fileExt('Report.FY24.PDF')).toBe('pdf')
    expect(fileExt('README')).toBe('')
  })
})

describe('uploadRoute', () => {
  const big = SERVER_UPLOAD_LIMIT + 1

  it('sends small files of any type to the server', () => {
    expect(uploadRoute({ name: 'scan.png', size: 1000 })).toBe('server')
    expect(uploadRoute({ name: 'a.pdf', size: SERVER_UPLOAD_LIMIT })).toBe('server')
  })

  it('extracts large PDFs, sheets and text in the browser', () => {
    for (const name of ['a.pdf', 'b.xlsx', 'c.xls', 'd.csv', 'e.txt']) {
      expect(uploadRoute({ name, size: big })).toBe('browser')
    }
  })

  it('rejects large files the browser cannot read', () => {
    expect(uploadRoute({ name: 'deck.docx', size: big })).toBe('too-large')
    expect(uploadRoute({ name: 'scan.jpg', size: big })).toBe('too-large')
  })
})
