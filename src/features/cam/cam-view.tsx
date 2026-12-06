'use client'

import { FileDown, FileText, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { SessionGate } from '@/components/feedback/session-gate'
import { ErrorBanner, LoadingState, PageHeader } from '@/components/feedback/states'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useCamDocx, useGenerateCam } from '@/lib/api/hooks'
import type { CamSection } from '@/lib/api/types'
import { exportCamPdf } from '@/lib/cam-pdf'
import { cn } from '@/lib/cn'
import { downloadBlob } from '@/lib/download'
import { fileSlug } from '@/lib/format'
import { logger } from '@/lib/logger'
import { useSession, useSetSession } from '@/lib/store/session-context'

const needsVerification = (v?: string) => !v || /to be verified|pending/i.test(v)

export function CamSectionBody({ section }: { section: CamSection }) {
  switch (section.type) {
    case 'fields':
      return (
        <table className="w-full text-sm">
          <tbody>
            {(section.fields ?? []).map((f, i) => (
              <tr key={i} className="border-t border-line">
                <th
                  scope="row"
                  className="w-2/5 py-2.5 pr-4 text-left align-top font-medium text-ink-soft"
                >
                  {f.label}
                </th>
                <td
                  className={cn(
                    'py-2.5 align-top',
                    needsVerification(f.value) && 'text-ink-faint italic',
                  )}
                >
                  {f.value || 'To be verified'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'risks':
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs tracking-wide text-ink-faint uppercase">
                <th scope="col" className="pb-2">
                  Risk
                </th>
                <th scope="col" className="pb-2">
                  Category
                </th>
                <th scope="col" className="pb-2">
                  Mitigant
                </th>
              </tr>
            </thead>
            <tbody>
              {(section.risks ?? []).map((r, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="py-2.5 pr-4 align-top">{r.risk}</td>
                  <td className="py-2.5 pr-4 align-top text-ink-soft">{r.category}</td>
                  <td className="py-2.5 align-top text-ink-soft">{r.mitigant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'list':
      return (
        <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-soft marker:font-semibold marker:text-accent">
          {(section.items ?? []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      )
    default:
      return (
        <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink-soft">
          {section.content}
        </p>
      )
  }
}

export function CamView() {
  const assessment = useSession((s) => s.assessment)
  const company = useSession((s) => s.company)
  const chunks = useSession((s) => s.chunks)
  const setSession = useSetSession()
  const generate = useGenerateCam()
  const docx = useCamDocx()
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)
  const sections = assessment?.cam_sections ?? []

  const vars = assessment && { name: company.name, sector: company.sector, assessment, chunks }

  const onGenerate = () =>
    vars &&
    generate.mutate(vars, {
      onSuccess: (res) =>
        setSession((s) =>
          s.assessment ? { assessment: { ...s.assessment, cam_sections: res.sections ?? [] } } : {},
        ),
    })

  const onPdf = async () => {
    if (!assessment) return
    setPdfBusy(true)
    setPdfError(null)
    try {
      await exportCamPdf(company, assessment, sections)
    } catch (e) {
      logger.error('cam pdf export failed', { message: (e as Error).message })
      setPdfError('Could not create the PDF. Try the DOCX export instead.')
    } finally {
      setPdfBusy(false)
    }
  }

  const error = generate.error?.message ?? docx.error?.message ?? pdfError

  return (
    <SessionGate
      title="CAM report"
      subtitle="Credit Appraisal Memorandum in bank template format"
      ready={assessment !== null}
      emptyTitle="No assessment yet"
      emptyDetail="Run a credit assessment first, then generate the CAM."
    >
      <PageHeader title="CAM report" subtitle={`Credit Appraisal Memorandum for ${company.name}`}>
        {sections.length > 0 && (
          <>
            <Button variant="secondary" onClick={onPdf} loading={pdfBusy}>
              {!pdfBusy && <FileDown aria-hidden />} PDF
            </Button>
            <Button
              variant="secondary"
              loading={docx.isPending}
              onClick={() =>
                vars &&
                docx.mutate(vars, {
                  onSuccess: (blob) => downloadBlob(blob, `CAM_${fileSlug(company.name)}.docx`),
                })
              }
            >
              {!docx.isPending && <FileText aria-hidden />} DOCX
            </Button>
          </>
        )}
        <Button onClick={onGenerate} loading={generate.isPending}>
          {!generate.isPending && <RefreshCw aria-hidden />}
          {sections.length > 0 ? 'Regenerate' : 'Generate CAM'}
        </Button>
      </PageHeader>
      <ErrorBanner message={error} onRetry={generate.isError ? onGenerate : undefined} />

      {generate.isPending ? (
        <LoadingState label="Filling the bank CAM template from your documents…" />
      ) : sections.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="mx-auto max-w-lg text-ink-soft">
            <b>Generate CAM</b> fills the standard bank Credit Appraisal Memorandum (applicant
            details, verification checklist, compliances, ratio analysis, risks and mitigants,
            committee decision) from your documents. Fields with no documentary evidence are marked{' '}
            <i>To be verified</i>.
          </p>
        </Card>
      ) : (
        <Accordion type="multiple" defaultValue={['section-0']} className="space-y-3">
          {sections.map((s, i) => (
            <AccordionItem key={i} value={`section-${i}`}>
              <AccordionTrigger>{s.title}</AccordionTrigger>
              <AccordionContent>
                <CamSectionBody section={s} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </SessionGate>
  )
}
