import type { Assessment, CamSection } from '@/lib/api/types'
import { fileSlug, formatMonths, formatPct, toNumber } from '@/lib/format'

/** Builds the Credit Appraisal Memorandum PDF. jsPDF is loaded only on click. */
export async function exportCamPdf(
  company: { name: string; sector: string },
  assessment: Assessment,
  sections: CamSection[],
) {
  const { default: JsPDF } = await import('jspdf')
  const doc = new JsPDF({ unit: 'pt', format: 'a4' })
  const width = doc.internal.pageSize.getWidth()
  const margin = 56
  const textWidth = width - margin * 2
  let y = 64

  const ensure = (need = 20) => {
    if (y > 800 - need) {
      doc.addPage()
      y = 64
    }
  }
  const write = (text: string, x: number, w: number, size = 10, style = 'normal') => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
    for (const line of doc.splitTextToSize(text, w) as string[]) {
      ensure()
      doc.text(line, x, y)
      y += size * 1.35
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor('#0b1f3a')
  doc.text('CREDIT APPRAISAL MEMORANDUM', margin, y)
  y += 24
  doc.setTextColor('#333')
  write(
    `Name of the Applicant: ${company.name}    Sector: ${company.sector || 'n/a'}`,
    margin,
    textWidth,
    11,
    'bold',
  )
  const loan = toNumber(assessment.recommended_loan_cr)
  write(
    `AI Risk Score: ${assessment.risk_score}/100 (${assessment.risk_band})   Decision: ${assessment.decision}   ` +
      `Recommended: Rs ${loan ?? 'n/a'} Cr @ ${formatPct(assessment.interest_rate_pct)} for ${formatMonths(assessment.tenor_months)}`,
    margin,
    textWidth,
  )
  y += 14

  for (const s of sections) {
    ensure(40)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12.5)
    doc.setTextColor('#0b1f3a')
    doc.text(s.title, margin, y)
    y += 16
    doc.setTextColor('#222')
    switch (s.type) {
      case 'fields':
        for (const f of s.fields ?? []) {
          ensure()
          const top = y
          write(f.label, margin, 190, 9.5, 'bold')
          const afterLabel = y
          y = top
          write(f.value || 'To be verified', margin + 200, textWidth - 200, 9.5)
          y = Math.max(y, afterLabel) + 3
        }
        break
      case 'risks':
        for (const r of s.risks ?? []) {
          write(`• [${r.category}] ${r.risk}`, margin, textWidth, 9.5, 'bold')
          write(`   Mitigant: ${r.mitigant}`, margin, textWidth, 9.5)
          y += 4
        }
        break
      case 'list':
        ;(s.items ?? []).forEach((item, i) => write(`${i + 1}. ${item}`, margin, textWidth, 9.5))
        break
      default:
        write(s.content ?? '', margin, textWidth)
    }
    y += 14
  }
  doc.save(`CAM_${fileSlug(company.name)}.pdf`)
}
