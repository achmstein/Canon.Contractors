import { createFileRoute } from '@tanstack/react-router'
import { ContractorStatement } from '@/features/contractors/statement'

export const Route = createFileRoute('/_authenticated/contractors/$contractorId')({
  component: ContractorStatement,
})
