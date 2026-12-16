import { createFileRoute } from '@tanstack/react-router'
import { Epoxy } from '@/features/epoxy'

export const Route = createFileRoute('/_authenticated/epoxy')({
  component: Epoxy,
})
