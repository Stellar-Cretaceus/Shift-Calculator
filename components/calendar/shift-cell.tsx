
import { AlertTriangle } from 'lucide-react'

import { cn } from '@/lib/utils'

import type {
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import type {
  ScheduleViolation,
} from '@/lib/scheduler/validation/validateSchedule'

import { ShiftBadge } from './shift-badge'

import {
  sortShiftsByTimeOfDay,
} from './utils/sort-shifts'

import { useState } from 'react'

import {
  isScheduleDrag,
  isCategoryDrag,
  readShiftDragData,
  readCategoryDragData,
  type ShiftDropTarget,
  type CategoryDragData,
} from './utils/shift-drag-data'


type ShiftCellProps = {
  date: string

  shifts: Shift[]

  categories: ShiftCategory[]

  roles: Role[]

  violations?: ScheduleViolation[]

  isRedDay?: boolean

  isOpen?: boolean

  onClick: () => void

  employeeId: number | null

  dragDisabled?: boolean

  onShiftDrop: (
    shiftId: number,
    target: ShiftDropTarget,
  ) => void

  onCategoryDrop: (
    data: CategoryDragData,
    target: ShiftDropTarget,
  ) => void

  isHintDestination?: boolean

  hintShiftId?: number | null

  hintConflictShiftIds?: Set<number>

  isHintRejected?: boolean
  showShiftOrigins?: boolean
}


export function ShiftCell({
  date,
  shifts,
  categories,
  roles,
  violations = [],
  isRedDay = false,
  isOpen = false,
  onClick,
  employeeId,
  dragDisabled = false,
  onShiftDrop,
  onCategoryDrop,
  isHintDestination = false,
  hintShiftId = null,
  hintConflictShiftIds,
  isHintRejected = false,
  showShiftOrigins = false,
}: ShiftCellProps) {

  const hasViolation =
    violations.length > 0

  const hasShifts =
    shifts.length > 0

  const sortedShifts =
    sortShiftsByTimeOfDay(
      shifts,
      categories,
    )
  
  const violationTooltip =
    hasViolation
      ? violations.map(
          violation =>
            `${violation.title}: ${violation.description}`,
        ).join('\n\n')
      : undefined
    
  const [isDragOver, setIsDragOver] =
  useState(false)
  

  
  function handleDragOver(
    event: React.DragEvent<HTMLTableCellElement>,
  ) {

    if (!isScheduleDrag(event.dataTransfer)) {
      return
    }

    event.stopPropagation()

    if (dragDisabled) {
      return
    }

    event.preventDefault()


    event.dataTransfer.dropEffect =

      isCategoryDrag(event.dataTransfer)

        ? 'copy'

        : 'move'


    setIsDragOver(true)

  }



  function handleDragLeave(
    event: React.DragEvent<HTMLTableCellElement>,
  ) {

    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return
    }

    setIsDragOver(false)
  }



  function handleDrop(
    event: React.DragEvent<HTMLTableCellElement>,
  ) {

    setIsDragOver(false)


    if (!isScheduleDrag(event.dataTransfer)) {
      return
    }


    event.preventDefault()

    event.stopPropagation()


    if (dragDisabled) {
      return
    }


    const target: ShiftDropTarget = {
      employeeId,
      date,
    }


    // Create a shift from the palette.
    if (isCategoryDrag(event.dataTransfer)) {

      const data =
        readCategoryDragData(
          event.dataTransfer,
        )

      if (data) {

        onCategoryDrop(
          data,
          target,
        )

      }

      return
    }


    // Move an existing shift.
    const data =
      readShiftDragData(
        event.dataTransfer,
      )


    if (data) {

      onShiftDrop(
        data.shiftId,
        target,
      )

    }

  }



  return (
    <td
      data-date={date}

      onDragOver={handleDragOver}

      onDragLeave={handleDragLeave}

      onDrop={handleDrop}

      onClick={() => {

        // Empty Open cells are not clickable.
        if (isOpen && !hasShifts) {
          return
        }

        onClick()
      }}

      className={cn(
        'p-1.5 text-center relative',
        'h-12 select-none transition',

        !isOpen &&
          'cursor-pointer hover:bg-muted/40',

        isOpen && hasShifts &&
          'cursor-pointer hover:bg-destructive/10',

        isRedDay &&
          'bg-red-500/[0.005]',

        hasViolation &&
          'ring-2 ring-inset ring-red-500 bg-red-500/10',

        isDragOver && !dragDisabled &&
          'bg-blue-500/15 ring-2 ring-inset ring-blue-500',

        isHintDestination && !isDragOver &&
          'bg-emerald-500/10 outline outline-1 -outline-offset-1 outline-emerald-500/70',

        isHintRejected && !isDragOver &&
          'bg-red-500/5 outline outline-1 -outline-offset-1 outline-red-500/60',
      )}

      title={violationTooltip}
    >

      {/* Violation indicator */}
      {hasViolation && (
        <AlertTriangle
          className="
            absolute
            top-0.5 right-0.5
            size-3 text-red-500
          "
        />
      )}


      {/* Shift badges */}
      {hasShifts ? (

        <div className="
          flex flex-wrap
          items-center justify-center
          gap-1
        ">

          {sortedShifts.map(shift => (

            <ShiftBadge
              key={shift.id}

              shift={shift}

              category={categories.find(
                category =>
                  category.id === shift.categoryId,
              )}

              role={roles.find(
                role =>
                  role.id === shift.roleId,
              )}

              isOpen={isOpen}

              dragDisabled={dragDisabled}

              isHintSelected={shift.id === hintShiftId}

              isHintConflict={
                hintConflictShiftIds?.has(shift.id) ?? false
              }
              showShiftOrigins={showShiftOrigins}
            />

          ))}

        </div>

      ) : (

        <span className="text-muted-foreground/15 font-light text-xs">
          -
        </span>

      )}

    </td>
  )
}
