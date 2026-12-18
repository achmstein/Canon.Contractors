import { type SileoOptions, sileo } from 'sileo'
import i18n from '@/lib/i18n'

type ToastType = 'success' | 'error' | 'info' | 'warning'

export type ToastOptions = {
  /** With a description, the message becomes the title and the description the line under it. */
  description?: string
  /** One button on the toast: "Print", "Undo", "Request the 80% cheque". */
  action?: { label: string; onClick: () => void }
  /** How long it stays, in milliseconds. Infinity keeps it until it is replaced or dismissed. */
  duration?: number
  /** Replaces the toast with this id instead of showing a new one (a download's progress). */
  id?: string
}

const titleOf = (type: ToastType) => i18n.t(`toast.${type}`)

function show(type: ToastType | 'loading', message: string, options?: ToastOptions) {
  const opts = {
    ...(options?.description || type === 'loading'
      ? { title: message, description: options?.description }
      : { title: titleOf(type), description: message }),
    ...(options?.action && { button: { title: options.action.label, onClick: options.action.onClick } }),
    ...(options?.duration !== undefined && { duration: options.duration === Infinity ? null : options.duration }),
    ...(options?.id && { id: options.id }),
    type,
  }
  // Sileo replaces a toast shown with the same id; the id is not in its public types.
  return sileo.show(opts as SileoOptions)
}

/**
 * The app's toasts, on Sileo: a pill with a short status word ("Done", "تم") that opens to show the
 * message. Call sites read like Sonner's: toast.success('Payment recorded').
 */
export const toast = {
  success: (message: string, options?: ToastOptions) => show('success', message, options),
  error: (message: string, options?: ToastOptions) => show('error', message, options),
  info: (message: string, options?: ToastOptions) => show('info', message, options),
  warning: (message: string, options?: ToastOptions) => show('warning', message, options),
  message: (message: string, options?: ToastOptions) => show('info', message, options),
  /** A toast that stays while something runs; show it again with its id to update or end it. */
  loading: (message: string, options?: ToastOptions) => show('loading', message, { duration: Infinity, ...options }),
  dismiss: (id: string) => sileo.dismiss(id),
}
