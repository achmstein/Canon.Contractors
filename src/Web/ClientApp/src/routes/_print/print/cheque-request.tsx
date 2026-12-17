import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { ChequeRequestPage } from '@/features/print/cheque-request-page'

export const Route = createFileRoute('/_print/print/cheque-request')({
  validateSearch: z.object({ site: z.string(), stage: z.coerce.number(), track: z.enum(['ac']).optional() }),
  component: ChequeRequestPage,
})
