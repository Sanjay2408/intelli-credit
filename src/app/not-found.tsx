import { EmptyState } from '@/components/feedback/states'

export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      detail="That page does not exist."
      cta="Go to dashboard"
      href="/"
    />
  )
}
