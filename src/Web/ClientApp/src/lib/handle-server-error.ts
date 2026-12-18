import { toast } from '@/lib/toast'
import { SwaggerException } from '@/web-api-client'
import i18n from '@/lib/i18n'

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
  code?: string
}

export function isSwaggerException(error: unknown): error is SwaggerException {
  return !!error && typeof error === 'object' && SwaggerException.isSwaggerException(error)
}

export function errorStatus(error: unknown): number {
  return isSwaggerException(error) ? error.status : 0
}

export function problemOf(error: unknown): ProblemDetails | undefined {
  if (!isSwaggerException(error)) return undefined
  try {
    return JSON.parse(error.response) as ProblemDetails
  } catch {
    return undefined
  }
}

/** The one sentence to show for a failed call: the server's own words when it gave any. */
export function errorMessage(error: unknown): string {
  const problem = problemOf(error)
  if (problem?.errors && Object.keys(problem.errors).length > 0)
    return Object.values(problem.errors).flat().join(' ')
  if (problem?.title) return problem.title
  if (errorStatus(error) === 403) return i18n.t('errors.forbidden')
  return i18n.t('errors.generic')
}

export function handleServerError(error: unknown) {
  toast.error(errorMessage(error))
}
