import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { SiteAlert } from '@/web-api-client'
import { Sites } from '@/features/sites'

export const Route = createFileRoute('/_authenticated/sites')({
  validateSearch: z.object({
    q: z.string().optional().catch(undefined),
    contractor: z.string().optional().catch(undefined),
    alert: z.enum(SiteAlert).optional().catch(undefined),
    view: z.enum(['waiting', 'followUp', 'completed']).optional().catch(undefined),
  }),
  component: Sites,
})
