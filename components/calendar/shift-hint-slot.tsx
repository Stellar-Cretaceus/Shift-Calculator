
'use client'

import { useState } from 'react'

import {
  Lightbulb,
  Loader2,
  X,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import {
  isShiftDrag,
  readShiftDragData,
} from './utils/shift-drag-data'




type ShiftHintSlotProps = {

  disabled?: boolean

  selectedLabel: string | null

  onSelectShift: (
    shiftId: number,
  ) => void

  onClear: () => void

  isAnalysing?: boolean
}


export function ShiftHintSlot({

  disabled = false,

  selectedLabel,

  onSelectShift,

  onClear,

  isAnalysing = false,

}: ShiftHintSlotProps) {


  const [isDragOver, setIsDragOver] =
    useState(false)


  return (

    <div

      onDragOver={event => {

        if (
          disabled ||
          !isShiftDrag(event.dataTransfer)
        ) {
          return
        }

        event.preventDefault()

        event.stopPropagation()

        event.dataTransfer.dropEffect = 'move'

        setIsDragOver(true)

      }}


      onDragLeave={event => {

        if (
          event.relatedTarget instanceof Node &&
          event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          return
        }

        setIsDragOver(false)

      }}


      onDrop={event => {

        setIsDragOver(false)

        if (
          disabled ||
          !isShiftDrag(event.dataTransfer)
        ) {
          return
        }

        event.preventDefault()

        event.stopPropagation()


        const data = readShiftDragData(
          event.dataTransfer,
        )


        if (data) {

          onSelectShift(data.shiftId)

        }

      }}


      className={cn(

        `
          flex items-center justify-center
          gap-2
          rounded-lg
          border border-dashed
          px-4 py-2
          text-xs font-medium
          transition-all duration-150
          select-none
        `,

        disabled

          ? 'opacity-40 cursor-not-allowed border-muted'

          : isDragOver

            ? 'border-amber-500 bg-amber-500/20 text-amber-500 ring-2 ring-amber-500'

            : selectedLabel

              ? 'border-amber-500/80 bg-amber-500/15 text-amber-500'

              : 'border-amber-500/40 bg-amber-500/5 text-amber-500',

      )}

      title="Drop an existing shift to find possible moves"

    >

      {isAnalysing ? (

        <Loader2 className="
          size-4 shrink-0
          animate-spin
          pointer-events-none
        " />

      ) : (

        <Lightbulb className="
          size-4 shrink-0
          pointer-events-none
        " />

      )}


      <span className="pointer-events-none">

        {isDragOver && !disabled

          ? 'Release to analyse'

          : isAnalysing

            ? 'Finding possible moves...'

            : selectedLabel ?? 'Drop for hint'

        }

      </span>


      {selectedLabel && (

        <button

          type="button"

          disabled={disabled}

          onClick={event => {

            event.stopPropagation()

            onClear()

          }}

          className="
            rounded p-0.5
            hover:bg-amber-500/20
            transition-colors
          "

          aria-label="Clear hint"

        >

          <X className="size-3.5" />

        </button>

      )}

    </div>

  )

}
