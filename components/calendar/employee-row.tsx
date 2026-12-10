
'use client'

import { cn } from '@/lib/utils'

import { useState, useEffect } from 'react'

import type {
  Employee,
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import type {
  ScheduleViolation,
} from '@/lib/scheduler/validation/validateSchedule'

import { ShiftCell } from './shift-cell'

import {
  isEmployeeDrag,
  writeEmployeeDragData,
  type EmployeeDropPosition,
  type ShiftDropTarget,
  type CategoryDragData,
} from './utils/shift-drag-data'



type EmployeeRowProps = {
  employee: Employee

  dates: string[]

  shifts: Shift[]

  categories: ShiftCategory[]

  roles: Role[]

  violations: ScheduleViolation[]

  redDates: Set<string>

  isDragging: boolean

  onCellClick: (
    employeeId: number,
    date: string,
  ) => void

  onDragStart: (
    employeeId: number,
  ) => void

  onDragEnd: () => void

  onDrop: (
    employeeId: number,
    position: EmployeeDropPosition,
  ) => void

  dragDisabled?: boolean

  onShiftDrop: (
    shiftId: number,
    target: ShiftDropTarget,
  ) => void

  onCategoryDrop: (
    data: CategoryDragData,
    target: ShiftDropTarget,
  ) => void

  draggingEmployeeId: number | null

  hintDestinationKeys: Set<string>

  hintShiftId: number | null

  hintConflictShiftIds: Set<number>

  hintRejectedCellKeys: Set<string>
  showShiftOrigins?: boolean
}


export function EmployeeRow({
  employee,
  dates,
  shifts,
  categories,
  roles,
  violations,
  redDates,
  isDragging,
  onCellClick,
  onDragStart,
  onDragEnd,
  onDrop,
  dragDisabled = false,
  onShiftDrop,
  onCategoryDrop,
  draggingEmployeeId,
  hintDestinationKeys,
  hintShiftId,
  hintConflictShiftIds,
  hintRejectedCellKeys,
  showShiftOrigins = false,
}: EmployeeRowProps) {

  const employeeShifts = shifts.filter(
    shift =>
      shift.employeeId === employee.id,
  )

  const employeeViolations = violations.filter(
    violation =>
      violation.employeeId === employee.id,
  )


  const [dropPosition, setDropPosition] =
    useState<EmployeeDropPosition | null>(null)


  useEffect(() => {

    if (
      draggingEmployeeId === null ||
      dragDisabled
    ) {

      setDropPosition(null)

    }

  }, [
    draggingEmployeeId,
    dragDisabled,
  ])



  return (
    <tr
      
        onDragOver={event => {
          if (
            dragDisabled ||
            !isEmployeeDrag(event.dataTransfer) ||
            draggingEmployeeId === employee.id
          ) {

            setDropPosition(null)

            return
          }

          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'

          const bounds =
            event.currentTarget.getBoundingClientRect()

          const midpoint =
            bounds.top + bounds.height / 2

          setDropPosition(
            event.clientY < midpoint
              ? 'before'
              : 'after',
          )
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
          setDropPosition(null)

        }}

        onDrop={event => {
          const position =
            dropPosition
          setDropPosition(null)
          if (
            dragDisabled ||
            !isEmployeeDrag(event.dataTransfer) ||
            position === null
          ) {
            return
          }

          event.preventDefault()
          event.stopPropagation()

          onDrop(
            employee.id,
            position,
          )

        }}


      className={cn(
        'hover:bg-muted/20 transition divide-x',

        isDragging &&
          'opacity-50',

        dropPosition === 'before' &&
        '[&>td]:shadow-[inset_0_2px_0_#3b82f6]',

        dropPosition === 'after' &&
        '[&>td]:shadow-[inset_0_-2px_0_#3b82f6]',
      )}
    >

      {/* Employee name and drag handle */}
      <td className="
        p-3 font-bold text-foreground
        bg-card sticky left-0 z-10
        shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]
        min-w-[160px] max-w-[200px]
      ">

        <div className="flex items-center gap-2">

          <button
            type="button"

            draggable={!dragDisabled}

            
            onDragStart={event => {
              event.stopPropagation()

              if (dragDisabled) {
                event.preventDefault()
                return
              }

              writeEmployeeDragData(
                event.dataTransfer,
                employee.id,
              )
              onDragStart(employee.id)
            }}

            onDragEnd={event => {
              event.stopPropagation()
              setDropPosition(null)
              onDragEnd()
            }}

            className="
              cursor-grab active:cursor-grabbing
              text-muted-foreground
              hover:text-foreground
              select-none
            "

            title="Drag to reorder employee"
          >
            ☰
          </button>


          <div className="size-1.5 rounded-full bg-primary/60 shrink-0" />

          <span className="truncate text-xs lg:text-sm">
            {employee.name}
          </span>

        </div>

      </td>


      {/* Employee's date cells */}
      {dates.map(date => (

        <ShiftCell
          key={date}

          date={date}

          shifts={employeeShifts.filter(
            shift => shift.date === date,
          )}

          categories={categories}

          roles={roles}

          violations={employeeViolations.filter(
            violation =>
              violation.date === date,
          )}

          isRedDay={redDates.has(date)}

          onClick={() =>
            onCellClick(
              employee.id,
              date,
            )
          }

          employeeId={employee.id}
          dragDisabled={dragDisabled}
          onShiftDrop={onShiftDrop}
          onCategoryDrop={onCategoryDrop}
          isHintDestination={
            hintDestinationKeys.has(
              `${employee.id}:${date}`,
            )
          }

          hintShiftId={hintShiftId}

          hintConflictShiftIds={hintConflictShiftIds}

          isHintRejected={
            hintRejectedCellKeys.has(
              `${employee.id}:${date}`,
            )
          }
          showShiftOrigins={showShiftOrigins}
        />

      ))}

    </tr>
  )
}
