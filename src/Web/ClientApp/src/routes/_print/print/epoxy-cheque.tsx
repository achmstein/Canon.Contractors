import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { EpoxyChequePage } from '@/features/print/cheque-request-page'

export const Route = createFileRoute('/_print/print/epoxy-cheque')({
  validateSearch: z.object({ receipt: z.string() }),
  component: EpoxyChequePage,
})
