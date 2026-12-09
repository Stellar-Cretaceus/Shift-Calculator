
'use client'

import { useState, useEffect } from 'react'

import { Trash2 } from 'lucide-react'

import { cn } from '@/lib/utils'

import {
  isShiftDrag,
  readShiftDragData,
} from './utils/shift-drag-data'


type ShiftTrashBinProps = {

  disabled?: boolean

  onDeleteShift: (
    shiftId: number,
  ) => void

}


export function ShiftTrashBin({

  disabled = false,

  onDeleteShift,

}: ShiftTrashBinProps) {


  const [isDragOver, setIsDragOver] =
    useState(false)


  // Clear highlighting after cancelled drags.
  useEffect(() => {

    function resetHighlight() {
      setIsDragOver(false)
    }

    window.addEventListener(
      'dragend',
      resetHighlight,
    )

    return () => {

      window.removeEventListener(
        'dragend',
        resetHighlight,
      )

    }

  }, [])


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


        const data =
          readShiftDragData(
            event.dataTransfer,
          )


        if (data) {

          onDeleteShift(
            data.shiftId,
          )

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

            ? 'border-red-500 bg-red-500/20 text-red-600 ring-2 ring-red-500 scale-105'

            : 'border-red-500/40 bg-red-500/5 text-red-500',

      )}

      title="Drag an existing shift here to delete it"

    >

      <Trash2 className="size-4 shrink-0 pointer-events-none" />


      <span className="pointer-events-none">

        {isDragOver && !disabled

          ? 'Release to delete'

          : 'Drop to delete'

        }

      </span>

    </div>

  )
}
