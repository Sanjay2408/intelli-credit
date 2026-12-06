'use client'

import { ArrowRight, Check, Wand2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ErrorBanner, PageHeader } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Field, Input, Textarea } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { useExtractForm, useRunAssessment, useVerifyIdentity } from '@/lib/api/hooks'
import { cn } from '@/lib/cn'
import { useHydrated, useSession, useSetSession } from '@/lib/store/session-context'
import { actions } from '@/lib/store/session-store'
import {
  emptyForm,
  mergeExtracted,
  toAssessRequest,
  validateForm,
  type CompanyFormValues,
  type FormErrors,
} from './form'
import { UploadPanel } from './upload-panel'
import { useDocumentUpload } from './use-document-upload'
import { VerificationCard } from './verification-card'

function Step({
  n,
  label,
  active,
  done,
}: {
  n: number
  label: string
  active: boolean
  done: boolean
}) {
  return (
    <li
      className={cn('flex items-center gap-2', active ? 'text-ink' : 'text-ink-faint')}
      aria-current={active && !done ? 'step' : undefined}
    >
      <span
        className={cn(
          'flex size-6 items-center justify-center rounded-full text-xs font-semibold',
          done ? 'bg-risk-low text-white' : active ? 'bg-accent text-white' : 'bg-ink/[0.07]',
        )}
      >
        {done ? <Check className="size-3.5" aria-label="done" /> : n}
      </span>
      <span className="hidden text-sm font-medium sm:inline">{label}</span>
    </li>
  )
}

export function NewAssessmentView() {
  const hydrated = useHydrated()
  // The heading renders on the server so it paints immediately (it is the LCP
  // element); the form mounts only after the saved session is read.
  return (
    <div>
      <PageHeader
        title="New credit assessment"
        subtitle="Upload financial documents of any size: PDF, Excel, CSV, Word, text, JSON or scanned images"
      />
      {hydrated ? <NewAssessmentForm /> : <Skeleton className="h-[34rem]" />}
    </div>
  )
}

function NewAssessmentForm() {
  const router = useRouter()
  const setSession = useSetSession()
  const chunks = useSession((s) => s.chunks)
  const documents = useSession((s) => s.documents)
  const company = useSession((s) => s.company)
  const ids = useSession((s) => s.ids)
  const verification = useSession((s) => s.verification)

  const [form, setForm] = useState<CompanyFormValues>(() => emptyForm(company))
  const [submitted, setSubmitted] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)
  // Validate live once the user has tried to submit, so an error clears the
  // moment it is fixed, whether by typing, auto-fill or uploading a file.
  const errors: FormErrors = submitted ? validateForm(form, chunks.length) : {}
  const hasErrors = Object.keys(errors).length > 0

  const { upload, status } = useDocumentUpload()
  const verify = useVerifyIdentity()
  const extract = useExtractForm()
  const assess = useRunAssessment()

  const set = (key: keyof CompanyFormValues) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const runVerification = (name: string, pan?: string, gstin?: string) =>
    verify.mutate(
      { name, pan, gstin },
      {
        onSuccess: (v) => setSession({ verification: v }),
        onError: (e) => setBanner(`Verification: ${e.message}`),
      },
    )

  async function handleFiles(files: File[]) {
    if (files.length === 0) return
    setBanner(null)
    const { processed, errors: failed } = await upload(files)
    if (failed.length) setBanner(failed.join(' · '))

    const detectedName = processed.find((p) => p.company_name)?.company_name ?? ''
    const detectedGstin = processed.find((p) => p.gstins?.length)?.gstins[0] ?? ''
    const detectedPan = processed.find((p) => p.pans?.length)?.pans[0] ?? ''
    setForm((f) => ({ ...f, name: f.name || detectedName, gstin: f.gstin || detectedGstin }))
    // Verify automatically the first time an identifier shows up.
    if ((detectedPan || detectedGstin) && !verification) {
      runVerification(form.name || detectedName, detectedPan, detectedGstin)
    }
  }

  function submit() {
    setSubmitted(true)
    setBanner(null)
    if (Object.keys(validateForm(form, chunks.length)).length > 0) return
    assess.mutate(toAssessRequest(form, chunks), {
      onSuccess: (result) => {
        setSession((s) =>
          actions.completeAssessment(s, result, {
            name: form.name.trim(),
            sector: form.sector.trim(),
            loanCr: form.loanCr,
          }),
        )
        router.push('/analysis')
      },
    })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit()
  }

  const hasDocs = documents.length > 0
  const formReady = form.name.trim() !== '' && chunks.length > 0
  const showVerification =
    ids.pans.length + ids.gstins.length > 0 || verify.isPending || verification !== null

  return (
    <div>
      <ol aria-label="Progress" className="mb-8 flex items-center gap-3 sm:gap-6">
        <Step n={1} label="Upload documents" active done={hasDocs} />
        <li aria-hidden className="h-px flex-1 bg-ink/10" />
        <Step n={2} label="Verify identity" active={hasDocs} done={verification !== null} />
        <li aria-hidden className="h-px flex-1 bg-ink/10" />
        <Step n={3} label="Company details" active={hasDocs} done={formReady} />
        <li aria-hidden className="h-px flex-1 bg-ink/10" />
        <Step n={4} label="AI assessment" active={formReady} done={false} />
      </ol>

      <ErrorBanner
        message={
          banner ??
          (hasErrors ? 'Fix the highlighted fields to run the assessment.' : assess.error?.message)
        }
        onRetry={assess.isError ? submit : undefined}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <UploadPanel
            documents={documents}
            status={status}
            error={errors.documents}
            onFiles={handleFiles}
            onRemove={(filename) => setSession((s) => actions.removeDocument(s, filename))}
          />
          {showVerification && (
            <VerificationCard
              pans={ids.pans}
              gstins={ids.gstins}
              verification={verification}
              verifying={verify.isPending}
              onVerify={() => runVerification(form.name, ids.pans[0], ids.gstins[0])}
            />
          )}
        </div>

        <Card className="h-fit">
          <form onSubmit={onSubmit} noValidate aria-label="Company details">
            <div className="mb-5 flex items-center justify-between gap-2">
              <CardTitle>Company details</CardTitle>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={chunks.length === 0}
                loading={extract.isPending}
                onClick={() =>
                  extract.mutate(chunks, {
                    onSuccess: (data) => setForm((f) => mergeExtracted(f, data)),
                    onError: (er) => setBanner(er.message),
                  })
                }
              >
                {!extract.isPending && <Wand2 aria-hidden />} Auto-fill from documents
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Company name *" error={errors.name} className="col-span-2">
                {(p) => (
                  <Input
                    {...p}
                    value={form.name}
                    onChange={set('name')}
                    placeholder="e.g. Meridian Industries Ltd"
                    autoComplete="organization"
                  />
                )}
              </Field>
              <Field label="Sector">
                {(p) => (
                  <Input
                    {...p}
                    value={form.sector}
                    onChange={set('sector')}
                    placeholder="Manufacturing"
                  />
                )}
              </Field>
              <Field label="Requested loan (₹ Cr)" error={errors.loanCr}>
                {(p) => (
                  <Input
                    {...p}
                    inputMode="decimal"
                    value={form.loanCr}
                    onChange={set('loanCr')}
                    placeholder="50"
                  />
                )}
              </Field>
              <Field label="Annual revenue (₹ Cr)" error={errors.revenue}>
                {(p) => (
                  <Input
                    {...p}
                    inputMode="decimal"
                    value={form.revenue}
                    onChange={set('revenue')}
                    placeholder="auto"
                  />
                )}
              </Field>
              <Field label="Net profit (₹ Cr)" error={errors.profit}>
                {(p) => (
                  <Input
                    {...p}
                    inputMode="decimal"
                    value={form.profit}
                    onChange={set('profit')}
                    placeholder="auto"
                  />
                )}
              </Field>
              <Field label="Total debt (₹ Cr)" error={errors.debt}>
                {(p) => (
                  <Input
                    {...p}
                    inputMode="decimal"
                    value={form.debt}
                    onChange={set('debt')}
                    placeholder="auto"
                  />
                )}
              </Field>
              <Field label="GSTIN" error={errors.gstin}>
                {(p) => (
                  <Input
                    {...p}
                    value={form.gstin}
                    onChange={set('gstin')}
                    placeholder="auto"
                    className="font-mono uppercase placeholder:font-sans placeholder:normal-case"
                  />
                )}
              </Field>
              <Field label="Primary due-diligence notes" className="col-span-2">
                {(p) => (
                  <Textarea
                    {...p}
                    value={form.notes}
                    onChange={set('notes')}
                    placeholder="Site visit observations, management interviews, market feedback…"
                  />
                )}
              </Field>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full"
              loading={assess.isPending}
              disabled={status !== null}
            >
              {assess.isPending ? (
                'Running AI credit assessment…'
              ) : (
                <>
                  Run AI assessment <ArrowRight aria-hidden />
                </>
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
