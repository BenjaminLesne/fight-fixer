import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/fights/$fightId')({
  component: FightDetailPage,
})

function FightDetailPage() {
  const { fightId } = Route.useParams()
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Fight Detail</h1>
      <p className="text-muted-foreground mt-2">Fight: {fightId}</p>
    </div>
  )
}
