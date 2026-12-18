import { EmptyState } from '@/ui/EmptyState'

// ponytail: stands in for each module's screen until its phase replaces the route element.
export function Placeholder({ label }: { label: string }) {
  return (
    <>
      <h1>{label}</h1>
      <EmptyState title="Nothing here yet">
        The {label.toLowerCase()} module arrives in a later release.
      </EmptyState>
    </>
  )
}
