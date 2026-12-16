import { createFileRoute } from '@tanstack/react-router'
import { Contractors } from '@/features/contractors'

export const Route = createFileRoute('/_authenticated/contractors/')({
  component: Contractors,
})
