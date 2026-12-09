import {
  AlertTriangle,
  Loader2,
} from 'lucide-react'

import type {
  SchedulerProgress,
} from '@/lib/scheduler/progress'

import {
  GenerationProgress,
} from '@/components/calendar/generation-progress'



type ScheduleStatusProps = {

  isDirty: boolean

  isValidating: boolean

  violationCount: number

  validationError?: string | null

  isGenerating: boolean

  generationError?: string | null

  generationProgress: SchedulerProgress | null

  generationMessage: string | null

  elapsedSeconds: number

  onCancelGeneration: () => void

}




export function ScheduleStatus({

  isDirty,

  isValidating,

  violationCount,

  validationError,

  isGenerating,

  generationError,

  generationProgress,

  generationMessage,

  elapsedSeconds,

  onCancelGeneration,

}: ScheduleStatusProps) {


  return (
    <>

      
      
      {/* Schedule generation indicator */}
      {isGenerating && (
        <GenerationProgress
          progress={generationProgress}
          message={generationMessage}
          elapsedSeconds={elapsedSeconds}
          onCancel={onCancelGeneration}
        />
      )}



      {/* Generation error */}
      {generationError && !isGenerating && (

        <div
          role="alert"
          className="
            text-xs
            bg-red-500/10
            text-red-500
            border
            border-red-500/20
            px-3 py-2
            rounded-lg
            font-medium
            flex items-center gap-2
          "
        >

          <AlertTriangle className="size-4 shrink-0" />

          <span>
            Schedule generation failed: {generationError}
          </span>

        </div>

      )}


      {/* Unsaved changes warning */}
      {isDirty && (
        <div className="
          text-xs
          bg-amber-500/10
          text-amber-500
          border
          border-amber-500/20
          px-3 py-2
          rounded-lg
          font-medium
          flex items-center gap-2
        ">

          <span className="relative flex h-2 w-2 shrink-0">

            <span className="
              animate-ping
              absolute
              inline-flex
              h-full w-full
              rounded-full
              bg-amber-400
              opacity-75
            " />

            <span className="
              relative
              inline-flex
              rounded-full
              h-2 w-2
              bg-amber-500
            " />

          </span>

          Working layout contains unsaved shifts.
          Click "Save Changes" to store them.

        </div>
      )}


      {/* Validation loading indicator */}
      {isValidating && (
        <div className="
          text-xs
          text-muted-foreground
          bg-muted/40
          border
          rounded-lg
          px-3 py-2
        ">
          Checking schedule rules...
        </div>
      )}


      {/* Validation request failure */}
      {validationError && (
        <div className="
          text-xs
          bg-red-500/10
          text-red-500
          border border-red-500/20
          px-3 py-2
          rounded-lg
          font-medium
          flex items-center gap-2
        ">

          <AlertTriangle className="size-4 shrink-0" />

          <span>
            {validationError}
            {' '}Modify the schedule to retry validation.
            Saving is temporarily disabled.
          </span>

        </div>
      )}


      {/* Schedule violation warning */}
      {violationCount > 0 && (
        <div className="
          text-xs
          bg-red-500/10
          text-red-500
          border
          border-red-500/20
          px-3 py-2
          rounded-lg
          font-medium
          flex items-center gap-2
        ">

          <AlertTriangle className="size-4 shrink-0" />

          <span>
            {violationCount}{' '}
            schedule rule violation
            {violationCount === 1 ? '' : 's'}
            {' '}found.
            Fix the red cells before saving.
          </span>

        </div>
      )}

    </>
  )
}
