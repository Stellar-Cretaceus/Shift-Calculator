
'use client'

import { Card } from '@/components/ui/card'

import { cn } from '@/lib/utils'

import type {
  Employee,
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import type {
  ScheduleViolation,
} from '@/lib/scheduler/validation/validateSchedule'

import { EmployeeRow } from './employee-row'
import { OpenShiftRow } from './open-shift-row'

import type {
  ShiftDropTarget,
  CategoryDragData,
  EmployeeDropPosition,
} from './utils/shift-drag-data'


const CALENDAR_WEEKDAYS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
]


type ScheduleMatrixProps = {
  employees: Employee[]

  dates: string[]

  shifts: Shift[]

  categories: ShiftCategory[]

  roles: Role[]

  holidays: {
    id: number
    date: string
    name: string
  }[]

  violations: ScheduleViolation[]

  draggingEmployeeId: number | null


  onDateClick: (
    date: string,
  ) => void

  onEmployeeCellClick: (
    employeeId: number,
    date: string,
  ) => void

  onOpenCellClick: (
    date: string,
  ) => void


  onEmployeeDragStart: (
    employeeId: number,
  ) => void

  onEmployeeDragEnd: () => void

  onEmployeeDrop: (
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

  hintDestinationKeys: Set<string>

  hintShiftId: number | null

  hintConflictShiftIds: Set<number>

  hintRejectedCellKeys: Set<string>
  showShiftOrigins?: boolean
}


export function ScheduleMatrix({
  employees,
  dates,
  shifts,
  categories,
  roles,
  holidays,
  violations,
  draggingEmployeeId,

  onDateClick,
  onEmployeeCellClick,
  onOpenCellClick,

  onEmployeeDragStart,
  onEmployeeDragEnd,
  onEmployeeDrop,

  dragDisabled = false,

  onShiftDrop,
  onCategoryDrop,

  hintDestinationKeys,
  hintShiftId,
  hintConflictShiftIds,
  hintRejectedCellKeys,
  showShiftOrigins = false,
}: ScheduleMatrixProps) {

  const holidayDates = new Set(
    holidays.map(
      holiday => holiday.date,
    ),
  )


  const redDates = new Set(
    dates.filter(date => {

      const day =
        new Date(`${date}T00:00:00`).getDay()

      return (
        day === 0 ||
        day === 6 ||
        holidayDates.has(date)
      )
    }),
  )


  return (
    <Card className="
      border rounded-xl overflow-hidden
      shadow-sm bg-card
    ">

      <div
        data-calendar-scroll
        className="w-full overflow-x-auto"
      >

        <table className="
          w-full border-collapse
          text-left text-xs
        ">

          {/* Spreadsheet header */}
          <thead>

            <tr className="bg-muted/40 border-b divide-x">

              <th className="
                p-3 font-bold text-muted-foreground
                bg-background sticky left-0 z-20
                shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]
                min-w-[140px] max-w-[180px]
                truncate
              ">
                Staff Name
              </th>


              {dates.map(date => {

                const dateObj =
                  new Date(`${date}T00:00:00`)

                return (
                  <th
                    key={date}

                    onClick={() =>
                      onDateClick(date)
                    }

                    className={cn(
                      'p-2 text-center font-bold',
                      'min-w-[48px] cursor-pointer',
                      'hover:bg-muted/60 transition select-none',

                      redDates.has(date)
                        ? 'text-red-500 bg-red-500/[0.02]'
                        : 'text-foreground',
                    )}
                  >

                    <div className="
                      text-[10px] font-medium
                      text-muted-foreground
                      tracking-tight opacity-70
                    ">
                      {CALENDAR_WEEKDAYS[
                        dateObj.getDay()
                      ]}
                    </div>

                    <div className="
                      text-sm mt-0.5 leading-none
                    ">
                      {dateObj.getDate()}
                    </div>

                  </th>
                )
              })}

            </tr>

          </thead>


          {/* Spreadsheet body */}
          <tbody className="divide-y">

            {employees.map(employee => (

              <EmployeeRow
                key={employee.id}

                employee={employee}

                dates={dates}

                shifts={shifts}

                categories={categories}

                roles={roles}

                violations={violations}

                redDates={redDates}

                isDragging={
                  draggingEmployeeId === employee.id
                }

                onCellClick={
                  onEmployeeCellClick
                }

                onDragStart={
                  onEmployeeDragStart
                }

                onDragEnd={
                  onEmployeeDragEnd
                }

                onDrop={
                  onEmployeeDrop
                }

                dragDisabled={dragDisabled}

                onShiftDrop={onShiftDrop}
                onCategoryDrop={onCategoryDrop}

                draggingEmployeeId={draggingEmployeeId}

                hintDestinationKeys={hintDestinationKeys}
                hintShiftId={hintShiftId}
                hintConflictShiftIds={hintConflictShiftIds}
                hintRejectedCellKeys={hintRejectedCellKeys}
                showShiftOrigins={showShiftOrigins}
              />

            ))}


            <OpenShiftRow
              dates={dates}

              shifts={shifts}

              categories={categories}

              roles={roles}

              onCellClick={
                onOpenCellClick
              }

              dragDisabled={dragDisabled}

              onShiftDrop={onShiftDrop}
              onCategoryDrop={onCategoryDrop}
              hintShiftId={hintShiftId}
              hintConflictShiftIds={hintConflictShiftIds}
              showShiftOrigins={showShiftOrigins}
            />

          </tbody>

        </table>

      </div>

    </Card>
  )
}
