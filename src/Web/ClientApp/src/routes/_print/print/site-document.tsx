import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { SiteDocumentPage } from '@/features/print/site-document-page'
import { siteDocuments } from '@/features/print/site-documents'

export const Route = createFileRoute('/_print/print/site-document')({
  validateSearch: z.object({ site: z.string(), doc: z.enum(siteDocuments) }),
  component: SiteDocumentPage,
})
