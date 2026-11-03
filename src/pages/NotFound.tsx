import { CloudOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface text-muted"><CloudOff size={28} /></span>
      <h1 className="mt-6 text-2xl font-extrabold tracking-tight">Nothing in the forecast here</h1>
      <p className="mt-2 text-sm text-muted">The page you're looking for doesn't exist or has been settled.</p>
      <Link to="/" className="mt-6"><Button>Back to Explore</Button></Link>
    </div>
  )
}
