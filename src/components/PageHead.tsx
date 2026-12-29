import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'

interface PageHeadProps {
  title: string
  subtitle?: string
  action?: ReactNode
  back?: { label: string; onClick: () => void }
}

export default function PageHead({ title, subtitle, action, back }: PageHeadProps) {
  return (
    <header className="page-head">
      <div className="page-head-text">
        {back && (
          <button type="button" className="back-link" onClick={back.onClick}>
            <ArrowLeft size={15} /> {back.label}
          </button>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="page-head-action">{action}</div>}
    </header>
  )
}
