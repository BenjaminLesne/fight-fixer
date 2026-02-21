import { createFileRoute } from '@tanstack/react-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { Label } from '#/components/ui/label'
import { Slider } from '#/components/ui/slider'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { StarRating } from '#/components/star-rating'

export const Route = createFileRoute('/_authenticated/fights/new')({
  component: NewFightPage,
})

const fightFormSchema = z.object({
  name: z
    .string()
    .min(1, 'Fight name is required')
    .max(200, 'Fight name must be 200 characters or less'),
  date: z.string().min(1, 'Date is required'),
  facts: z
    .string()
    .min(1, 'Facts are required')
    .max(5000, 'Facts must be 5000 characters or less'),
  myPov: z.string().max(5000, 'Must be 5000 characters or less'),
  partnerPov: z.string().max(5000, 'Must be 5000 characters or less'),
  conclusion: z.string().max(5000, 'Must be 5000 characters or less'),
  intensity: z
    .number()
    .min(1, 'Intensity is required')
    .max(5),
  seriousness: z
    .number()
    .min(1, 'Seriousness is required')
    .max(5),
  fixed: z
    .number()
    .min(1)
    .max(5),
})

type FightFormValues = z.infer<typeof fightFormSchema>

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

function toLocalDatetimeString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function NewFightPage() {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FightFormValues>({
    resolver: zodResolver(fightFormSchema),
    defaultValues: {
      name: '',
      date: toLocalDatetimeString(new Date()),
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

  const onSubmit = (_data: FightFormValues) => {
    // Submission handled in US-011
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">New Fight</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* Fight name & date */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Fight name *</Label>
              <Input
                id="name"
                placeholder="What was it about?"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="datetime-local"
                {...register('date')}
              />
              {errors.date && (
                <p className="text-sm text-destructive">{errors.date.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Narratives */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">What happened</CardTitle>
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

        {/* Ratings */}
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

        {/* Submit placeholder — actual submission in US-011 */}
        <Button type="submit" size="lg">
          Log Fight
        </Button>
      </form>
    </div>
  )
}
