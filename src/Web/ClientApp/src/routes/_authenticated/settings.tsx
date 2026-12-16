import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Settings } from '@/features/settings'

export const Route = createFileRoute('/_authenticated/settings')({
  validateSearch: z.object({
    tab: z.enum(['general', 'engineers', 'users']).optional().catch(undefined),
  }),
  component: Settings,
})
