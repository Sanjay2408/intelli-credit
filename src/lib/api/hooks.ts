'use client'

import { useMutation } from '@tanstack/react-query'
import type { ApiError } from './client'
import * as api from './endpoints'
import type { Assessment, AssessRequest, Chunk } from './types'

// Every backend call is a POST that runs an LLM, so they are mutations:
// they run on user intent, never on mount, and never retry on their own.
// Each hook gives screens isPending / error / data for proper loading,
// error and empty states.

export const useVerifyIdentity = () =>
  useMutation<Awaited<ReturnType<typeof api.verifyIdentity>>, ApiError, { name: string; pan?: string; gstin?: string }>({
    mutationKey: ['verify'],
    mutationFn: ({ name, pan, gstin }) => api.verifyIdentity(name, pan, gstin),
  })

export const useExtractForm = () =>
  useMutation<Awaited<ReturnType<typeof api.extractForm>>, ApiError, Chunk[]>({
    mutationKey: ['extract-form'],
    mutationFn: (chunks) => api.extractForm(chunks),
  })

export const useRunAssessment = () =>
  useMutation<Assessment, ApiError, AssessRequest>({ mutationKey: ['assess'], mutationFn: (payload) => api.runAssessment(payload) })

export const useDocQuery = () =>
  useMutation<Awaited<ReturnType<typeof api.queryDocuments>>, ApiError, { question: string; chunks: Chunk[] }>({
    mutationKey: ['query'],
    mutationFn: ({ question, chunks }) => api.queryDocuments(question, chunks),
  })

export const useSwot = () =>
  useMutation<Awaited<ReturnType<typeof api.runSwot>>, ApiError, { name: string; sector: string; chunks: Chunk[] }>({
    mutationKey: ['swot'],
    mutationFn: ({ name, sector, chunks }) => api.runSwot(name, sector, chunks),
  })

export const useGstValidation = () =>
  useMutation<Awaited<ReturnType<typeof api.validateGst>>, ApiError, { name: string; chunks: Chunk[] }>({
    mutationKey: ['gst'],
    mutationFn: ({ name, chunks }) => api.validateGst(chunks, name),
  })

export const useResearch = () =>
  useMutation<Awaited<ReturnType<typeof api.runResearch>>, ApiError, { name: string; sector: string; query?: string }>({
    mutationKey: ['research'],
    mutationFn: ({ name, sector, query }) => api.runResearch(name, sector, query),
  })

type CamVars = { name: string; sector: string; assessment: Assessment; chunks: Chunk[] }

export const useGenerateCam = () =>
  useMutation<Awaited<ReturnType<typeof api.generateCam>>, ApiError, CamVars>({
    mutationKey: ['cam'],
    mutationFn: ({ name, sector, assessment, chunks }) => api.generateCam(name, sector, assessment, chunks),
  })

export const useCamDocx = () =>
  useMutation<Blob, ApiError, CamVars>({
    mutationKey: ['cam-docx'],
    mutationFn: ({ name, sector, assessment, chunks }) => api.fetchCamDocx(name, sector, assessment, chunks),
  })
