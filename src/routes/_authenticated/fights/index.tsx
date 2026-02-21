import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../../../convex/_generated/api'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Badge } from '#/components/ui/badge'
import { Skeleton } from '#/components/ui/skeleton'
import { Swords, Star, Plus } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Suspense } from 'react'

export const Route = createFileRoute('/_authenticated/fights/')({
  component: FightsPage,
})

function FightsPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Fights</h1>
        <Link to="/fights/new">
          <Button size="sm" className="gap-1">
            <Plus size={16} />
            New Fight
          </Button>
        </Link>
      </div>
      <Suspense fallback={<FightListSkeleton />}>
        <FightList />
      </Suspense>
    </div>
  )
}

function FightList() {
  const { data: fights } = useSuspenseQuery(
    convexQuery(api.fights.getMyFights, {})
  )

  if (fights.length === 0) {
    return (
      <div className="text-center py-16">
        <Swords className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-lg font-medium mb-2">No fights yet</h2>
        <p className="text-muted-foreground mb-4">
          Log your first conflict to get started.
        </p>
        <Link to="/fights/new">
          <Button className="gap-1">
            <Plus size={16} />
            New Fight
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {fights.map((fight) => (
        <Link
          key={fight._id}
          to="/fights/$fightId"
          params={{ fightId: fight._id }}
          className="block"
        >
          <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
            <CardHeader className="pb-0">
              <CardTitle className="text-base">{fight.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(fight.date).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {fight.participantNames.map((name, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {name}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-2">
                  {fight.intensity !== null && (
                    <div className="flex items-center gap-1" title="Intensity">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < fight.intensity!
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-muted-foreground/30'
                          }
                        />
                      ))}
                    </div>
                  )}
                  {fight.fixed !== null && (
                    <Badge
                      variant={fight.fixed >= 4 ? 'default' : 'outline'}
                      className="text-xs"
                    >
                      Fixed: {fight.fixed}/5
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}

function FightListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Card key={i}>
          <CardHeader className="pb-0">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-24 mt-1" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-5 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
