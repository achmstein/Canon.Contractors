import { type ReactNode } from 'react'

type PageHeaderProps = {
  /** A shadcn Breadcrumb, for a page that sits under another (ID Cards › Templates). */
  breadcrumb?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Buttons on the end side: secondary first, the primary action last. */
  actions?: ReactNode
}

/** The top of every page: one h1, an optional line under it, and the page's actions. */
export function PageHeader({ breadcrumb, title, description, actions }: PageHeaderProps) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-x-4 gap-y-2'>
      <div className='min-w-0 space-y-1'>
        {breadcrumb && <div className='mb-2'>{breadcrumb}</div>}
        <h1 className='text-2xl font-semibold tracking-tight'>{title}</h1>
        {description && <p className='text-sm text-muted-foreground'>{description}</p>}
      </div>
      {actions && <div className='flex flex-wrap items-center gap-2'>{actions}</div>}
    </div>
  )
}
