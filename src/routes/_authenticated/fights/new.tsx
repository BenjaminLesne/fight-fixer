import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/fights/new')({
  component: NewFightPage,
})

function NewFightPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">New Fight</h1>
      <p className="text-muted-foreground mt-2">Coming soon...</p>
    </div>
  )
}
