import { useState, Suspense } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery, useConvexMutation } from '@convex-dev/react-query'
import { api } from '../../../../convex/_generated/api'
import type { Id } from '../../../../convex/_generated/dataModel'
import { authClient } from '#/lib/auth-client'
import { Button } from '#/components/ui/button'
import { Textarea } from '#/components/ui/textarea'
import { Label } from '#/components/ui/label'
import { Slider } from '#/components/ui/slider'
import { Badge } from '#/components/ui/badge'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { StarRating } from '#/components/star-rating'
import { toast } from 'sonner'
import { CalendarDays, Eye, Pencil, Users } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/fights/$fightId')({
  component: FightDetailPage,
})

const responseFormSchema = z.object({
  facts: z
    .string()
    .min(1, 'Facts are required')
    .max(5000, 'Facts must be 5000 characters or less'),
  myPov: z.string().max(5000, 'Must be 5000 characters or less'),
  partnerPov: z.string().max(5000, 'Must be 5000 characters or less'),
  conclusion: z.string().max(5000, 'Must be 5000 characters or less'),
  intensity: z.number().min(1, 'Intensity is required').max(5),
  seriousness: z.number().min(1, 'Seriousness is required').max(5),
  fixed: z.number().min(1).max(5),
})

type ResponseFormValues = z.infer<typeof responseFormSchema>

const INTENSITY_LABELS: Record<number, string> = {
  1: 'Calm',
  2: 'Tense',
  3: 'Heated',
  4: 'Yelling',
  5: 'Screaming',
}

const SERIOUSNESS_LABELS: Record<number, string> = {
  1: 'Trivial',
  2: 'Minor',
  3: 'Moderate',
  4: 'Serious',
  5: 'Crisis',
}

const FIXED_LABELS: Record<number, string> = {
  1: 'Totally disagree',
  2: 'Disagree',
  3: 'Neutral',
  4: 'Agree',
  5: 'Totally agree',
}

function FightDetailPage() {
  const { fightId } = Route.useParams()
  return (
    <Suspense
      fallback={
        <div className="p-6 max-w-2xl mx-auto">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-5 w-40 mb-6" />
          <div className="flex flex-col gap-6">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      }
    >
      <FightDetail fightId={fightId as Id<'fights'>} />
    </Suspense>
  )
}

function FightDetail({ fightId }: { fightId: Id<'fights'> }) {
  const { data: fight } = useSuspenseQuery(
    convexQuery(api.fights.getFight, { fightId })
  )
  const { data: session } = authClient.useSession()
  const currentUserId = session?.user.id
  const [revealed, setRevealed] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const myResponse = fight.responses.find(
    (r) => r.responderId === currentUserId
  )
  const partnerResponses = fight.responses.filter(
    (r) => r.responderId !== currentUserId
  )

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Fight header */}
      <h1 className="text-2xl font-bold">{fight.name}</h1>
      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={14} />
          {new Date(fight.date).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
        <span className="flex items-center gap-1.5">
          <Users size={14} />
          {fight.participants.map((p) => p.name).join(', ')}
        </span>
      </div>

      <Separator className="my-6" />

      {myResponse ? (
        isEditing ? (
          <ResponseForm
            fightId={fightId}
            editResponseId={myResponse._id}
            initialValues={{
              facts: myResponse.facts,
              myPov: myResponse.myPov,
              partnerPov: myResponse.partnerPov,
              conclusion: myResponse.conclusion,
              intensity: myResponse.intensity,
              seriousness: myResponse.seriousness,
              fixed: myResponse.fixed,
            }}
            onCancel={() => setIsEditing(false)}
            onSaved={() => setIsEditing(false)}
          />
        ) : (
          <ResponseDisplay
            response={myResponse}
            onEdit={() => setIsEditing(true)}
          />
        )
      ) : (
        <ResponseForm fightId={fightId} />
      )}

      {/* Partner responses - only visible after user has submitted their own */}
      {myResponse && partnerResponses.length > 0 && (
        <>
          <Separator className="my-6" />
          {revealed ? (
            <div className="flex flex-col gap-6">
              {partnerResponses.map((r) => (
                <PartnerResponseDisplay
                  key={r._id}
                  response={r}
                />
              ))}
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setRevealed(true)}
            >
              <Eye size={16} className="mr-2" />
              Reveal partner answers ({partnerResponses.length})
            </Button>
          )}
        </>
      )}
    </div>
  )
}

function ResponseDisplay({
  response,
  onEdit,
}: {
  response: {
    facts: string
    myPov: string
    partnerPov: string
    intensity: number
    seriousness: number
    conclusion: string
    fixed: number
  }
  onEdit?: () => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">My Response</CardTitle>
          {onEdit && (
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Pencil size={14} className="mr-1.5" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <Label className="text-muted-foreground text-xs">Facts</Label>
            <p className="mt-1 whitespace-pre-wrap">{response.facts}</p>
          </div>
          {response.myPov && (
            <div>
              <Label className="text-muted-foreground text-xs">
                My point of view
              </Label>
              <p className="mt-1 whitespace-pre-wrap">{response.myPov}</p>
            </div>
          )}
          {response.partnerPov && (
            <div>
              <Label className="text-muted-foreground text-xs">
                Partner's point of view
              </Label>
              <p className="mt-1 whitespace-pre-wrap">{response.partnerPov}</p>
            </div>
          )}
          {response.conclusion && (
            <div>
              <Label className="text-muted-foreground text-xs">
                Conclusion
              </Label>
              <p className="mt-1 whitespace-pre-wrap">{response.conclusion}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ratings</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <Label className="text-muted-foreground text-xs">Intensity</Label>
            <StarRating
              value={response.intensity}
              labels={INTENSITY_LABELS}
              readOnly
            />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">
              Seriousness
            </Label>
            <StarRating
              value={response.seriousness}
              labels={SERIOUSNESS_LABELS}
              readOnly
            />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">Fixed</Label>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={response.fixed >= 4 ? 'default' : 'secondary'}>
                {response.fixed}/5
              </Badge>
              <span className="text-sm text-muted-foreground">
                {FIXED_LABELS[response.fixed]}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PartnerResponseDisplay({
  response,
}: {
  response: {
    responderName: string
    facts: string
    myPov: string
    partnerPov: string
    intensity: number
    seriousness: number
    conclusion: string
    fixed: number
  }
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{response.responderName}'s Response</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <Label className="text-muted-foreground text-xs">Facts</Label>
          <p className="mt-1 whitespace-pre-wrap">{response.facts}</p>
        </div>
        {response.myPov && (
          <div>
            <Label className="text-muted-foreground text-xs">
              Their point of view
            </Label>
            <p className="mt-1 whitespace-pre-wrap">{response.myPov}</p>
          </div>
        )}
        {response.partnerPov && (
          <div>
            <Label className="text-muted-foreground text-xs">
              How they see your point of view
            </Label>
            <p className="mt-1 whitespace-pre-wrap">{response.partnerPov}</p>
          </div>
        )}
        {response.conclusion && (
          <div>
            <Label className="text-muted-foreground text-xs">
              Conclusion
            </Label>
            <p className="mt-1 whitespace-pre-wrap">{response.conclusion}</p>
          </div>
        )}

        <Separator />

        <div className="flex flex-col gap-3">
          <div>
            <Label className="text-muted-foreground text-xs">Intensity</Label>
            <StarRating
              value={response.intensity}
              labels={INTENSITY_LABELS}
              readOnly
            />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">Seriousness</Label>
            <StarRating
              value={response.seriousness}
              labels={SERIOUSNESS_LABELS}
              readOnly
            />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">Fixed</Label>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={response.fixed >= 4 ? 'default' : 'secondary'}>
                {response.fixed}/5
              </Badge>
              <span className="text-sm text-muted-foreground">
                {FIXED_LABELS[response.fixed]}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ResponseForm({
  fightId,
  editResponseId,
  initialValues,
  onCancel,
  onSaved,
}: {
  fightId: Id<'fights'>
  editResponseId?: Id<'fightResponses'>
  initialValues?: ResponseFormValues
  onCancel?: () => void
  onSaved?: () => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const submitResponse = useConvexMutation(api.fights.submitResponse)
  const updateResponse = useConvexMutation(api.fights.updateResponse)
  const isEdit = !!editResponseId

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResponseFormValues>({
    resolver: zodResolver(responseFormSchema),
    defaultValues: initialValues ?? {
      facts: '',
      myPov: '',
      partnerPov: '',
      conclusion: '',
      intensity: 0,
      seriousness: 0,
      fixed: 3,
    },
  })

  const fixedValue = watch('fixed')

  const onSubmit = async (data: ResponseFormValues) => {
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateResponse({
          fightResponseId: editResponseId,
          facts: data.facts,
          myPov: data.myPov,
          partnerPov: data.partnerPov,
          intensity: data.intensity,
          seriousness: data.seriousness,
          conclusion: data.conclusion,
          fixed: data.fixed,
        })
        toast.success('Response updated')
        onSaved?.()
      } else {
        await submitResponse({
          fightId,
          facts: data.facts,
          myPov: data.myPov,
          partnerPov: data.partnerPov,
          intensity: data.intensity,
          seriousness: data.seriousness,
          conclusion: data.conclusion,
          fixed: data.fixed,
        })
        toast.success('Response submitted')
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to save response'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Response</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="facts">Facts *</Label>
            <Textarea
              id="facts"
              placeholder="Objective facts about what happened..."
              rows={4}
              {...register('facts')}
            />
            {errors.facts && (
              <p className="text-sm text-destructive">
                {errors.facts.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="myPov">My point of view</Label>
            <Textarea
              id="myPov"
              placeholder="How I see it..."
              rows={3}
              {...register('myPov')}
            />
            {errors.myPov && (
              <p className="text-sm text-destructive">
                {errors.myPov.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="partnerPov">Partner's point of view</Label>
            <Textarea
              id="partnerPov"
              placeholder="How I think they see it..."
              rows={3}
              {...register('partnerPov')}
            />
            {errors.partnerPov && (
              <p className="text-sm text-destructive">
                {errors.partnerPov.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="conclusion">Conclusion</Label>
            <Textarea
              id="conclusion"
              placeholder="How it ended or was resolved..."
              rows={3}
              {...register('conclusion')}
            />
            {errors.conclusion && (
              <p className="text-sm text-destructive">
                {errors.conclusion.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ratings</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label>Intensity *</Label>
            <Controller
              name="intensity"
              control={control}
              render={({ field }) => (
                <StarRating
                  value={field.value}
                  onChange={field.onChange}
                  labels={INTENSITY_LABELS}
                />
              )}
            />
            {errors.intensity && (
              <p className="text-sm text-destructive">
                {errors.intensity.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Seriousness *</Label>
            <Controller
              name="seriousness"
              control={control}
              render={({ field }) => (
                <StarRating
                  value={field.value}
                  onChange={field.onChange}
                  labels={SERIOUSNESS_LABELS}
                />
              )}
            />
            {errors.seriousness && (
              <p className="text-sm text-destructive">
                {errors.seriousness.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Fixed:{' '}
              <span className="text-muted-foreground font-normal">
                {FIXED_LABELS[fixedValue]}
              </span>
            </Label>
            <Controller
              name="fixed"
              control={control}
              render={({ field }) => (
                <Slider
                  min={1}
                  max={5}
                  step={1}
                  value={[field.value]}
                  onValueChange={([v]) => field.onChange(v)}
                />
              )}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 — {FIXED_LABELS[1]}</span>
              <span>5 — {FIXED_LABELS[5]}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
          {submitting
            ? isEdit
              ? 'Saving...'
              : 'Submitting...'
            : isEdit
              ? 'Save Changes'
              : 'Submit Response'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
