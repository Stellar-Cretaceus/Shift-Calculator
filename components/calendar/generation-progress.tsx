
'use client'

import {
  Loader2,
  Clock3,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import {
  GENERATION_STAGE_LABELS,
  type SchedulerProgress,
} from '@/lib/scheduler/progress'

import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'


type GenerationProgressProps = {
  progress: SchedulerProgress | null

  message: string | null

  elapsedSeconds: number

  onCancel: () => void
}


function formatElapsedTime(
  seconds: number,
): string {

  if (seconds < 60) {
    return `${seconds}s`
  }

  const minutes =
    Math.floor(seconds / 60)

  const remainingSeconds =
    seconds % 60

  return `${minutes}m ${remainingSeconds}s`
}


export function GenerationProgress({

  progress,

  message,

  elapsedSeconds,

  onCancel,

}: GenerationProgressProps) {


  // ============================================
  // Derived progress values
  // ============================================

  const attempt =
    progress?.attempt ?? 0

  const totalAttempts =
    progress?.totalAttempts ?? 5


  const completedAttempts =

    progress?.stage === 'completed' ||
    progress?.stage === 'comparing'

      ? attempt

      : Math.max(0, attempt - 1)


  const completedBlocks =
    progress?.completedBlocks ?? 0

  const totalBlocks =
    progress?.totalBlocks ?? 0


  const blockProgress =

    totalBlocks > 0

      ? Math.min(
          100,
          completedBlocks / totalBlocks * 100,
        )

      : 0


  const stageLabel =

    message ??

    (
      progress

        ? GENERATION_STAGE_LABELS[
            progress.stage
          ]

        : 'Preparing scheduler...'
    )


  // ============================================
  // Presentation
  // ============================================

  return (

    <div
      role="status"
      className="
        rounded-xl
        border border-blue-500/20
        bg-blue-500/5
        p-4
        space-y-4
      "
    >


      {/* Header */}
      <div className="flex items-center gap-3">

        <div className="
          rounded-lg
          bg-blue-500/10
          p-2.5
        ">

          <Loader2 className="
            size-5
            text-blue-500
            animate-spin
          " />

        </div>


        <div className="flex-1">

          <div className="font-semibold text-sm">
            Generating schedule
          </div>

          <div className="
            text-xs
            text-muted-foreground
          ">

            {attempt > 0

              ? `Attempt ${attempt} of ${totalAttempts}`

              : 'Initializing generation...'

            }

          </div>

        </div>


        <div className="
          flex items-center gap-1.5
          text-xs
          text-muted-foreground
          tabular-nums
        ">

          <Clock3 className="size-3.5" />

          {formatElapsedTime(elapsedSeconds)}

        </div>

      </div>


      {/* Generation attempt indicators */}
      <div className="flex gap-1.5">

        {Array.from({

          length: totalAttempts,

        }, (_, index) => {

          const attemptNumber =
            index + 1


          const isCompleted =
            attemptNumber <= completedAttempts

          const isCurrent =
            attemptNumber === attempt &&
            !isCompleted


          return (

            <div
              key={attemptNumber}
              className="flex-1 space-y-1"
            >

              <div className={cn(

                'h-1.5 rounded-full transition-colors',

                isCompleted
                  ? 'bg-emerald-500'

                  : isCurrent
                    ? 'bg-blue-500 animate-pulse'

                    : 'bg-muted-foreground/15',

              )} />


              <div className="
                text-center
                text-[10px]
                text-muted-foreground
              ">

                #{attemptNumber}

              </div>

            </div>

          )

        })}

      </div>


      {/* Current operation */}
      <div className="space-y-1">

        <div className="
          text-xs
          text-muted-foreground
        ">
          Current operation
        </div>

        <div className="
          text-sm
          font-medium
          text-blue-500
        ">

          {stageLabel}

        </div>

      </div>


      {/* Actual shift block progress */}
      {progress?.stage === 'filling-blocks' && (

        <div className="space-y-2">

          <div className="
            flex items-center justify-between
            text-xs text-muted-foreground
          ">

            <span>
              Shift blocks processed
            </span>

            <span className="tabular-nums">

              {completedBlocks} / {totalBlocks}

            </span>

          </div>


          <div
            role="progressbar"
            aria-label="Shift blocks processed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(blockProgress)}
            className="
              h-2
              rounded-full
              overflow-hidden
              bg-muted
            "
          >

            <div

              className="
                h-full
                rounded-full
                bg-blue-500
                transition-all
                duration-200
              "

              style={{
                width: `${blockProgress}%`,
              }}

            />

          </div>


          {progress.currentDate && (

            <div className="
              text-[11px]
              text-muted-foreground
            ">

              Processing date: {progress.currentDate}

            </div>

          )}

        </div>

      )}


      {/* Generation statistics */}
      <div className="
        grid grid-cols-2
        gap-3
      ">

        <div className="
          rounded-lg
          border border-border/50
          bg-background/50
          p-3
        ">

          <div className="
            text-[11px]
            text-muted-foreground
          ">
            Best unfilled slots
          </div>

          <div className={cn(

            'text-xl font-semibold tabular-nums',

            progress?.bestUnfilledCount === 0 &&
              'text-emerald-500',

          )}>

            {progress?.bestUnfilledCount ?? '—'}

          </div>

        </div>


        <div className="
          rounded-lg
          border border-border/50
          bg-background/50
          p-3
        ">

          <div className="
            text-[11px]
            text-muted-foreground
          ">
            Completed attempts
          </div>

          <div className="
            text-xl
            font-semibold
            tabular-nums
          ">

            {completedAttempts}

            <span className="
              text-sm
              font-normal
              text-muted-foreground
            ">

              {' / '}{totalAttempts}

            </span>

          </div>

        </div>

      </div>

      {/* Footer */}
      <div className="
        flex items-center
        justify-between
        gap-3
      ">

        <div className="
          text-[11px]
          text-muted-foreground
        ">

          The schedule will appear automatically
          when generation finishes.

        </div>


        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="
            shrink-0
            text-destructive
            border-destructive/30
            hover:bg-destructive/10
            hover:text-destructive
          "
        >

          <X className="size-3.5 mr-1" />

          Cancel generation

        </Button>

      </div>



    </div>

  )
}
