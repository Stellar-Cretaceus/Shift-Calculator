
import type {
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import { ShiftCell } from './shift-cell'

import type {
  ShiftDropTarget,
  CategoryDragData,
} from './utils/shift-drag-data'




type OpenShiftRowProps = {
  dates: string[]

  shifts: Shift[]

  categories: ShiftCategory[]

  roles: Role[]

  onCellClick: (
    date: string,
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

  hintShiftId: number | null

  hintConflictShiftIds: Set<number>
  showShiftOrigins?: boolean
}


export function OpenShiftRow({
  dates,
  shifts,
  categories,
  roles,
  onCellClick,
  dragDisabled = false,
  onShiftDrop,
  onCategoryDrop,
  hintShiftId,
  hintConflictShiftIds,
  showShiftOrigins = false,
}: OpenShiftRowProps) {

  const openShifts = shifts.filter(
    shift => shift.employeeId === null,
  )



  return (
    <tr className="
      bg-destructive/[0.02]
      hover:bg-destructive/[0.04]
      divide-x border-t-2
    ">

      {/* Open row label */}
      <td className="
        p-3 font-extrabold text-destructive
        bg-card sticky left-0 z-10
        shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]
        min-w-[140px] max-w-[180px]
      ">

        <div className="flex items-center gap-2">

          <div className="
            size-2 rounded-full bg-destructive
            animate-pulse shrink-0
          " />

          <span className="truncate text-xs lg:text-sm">
            Open / ตกหล่น
          </span>

        </div>

      </td>


      {/* Unassigned shifts by date */}
      {dates.map(date => (

        <ShiftCell
          key={date}

          date={date}

          shifts={openShifts.filter(
            shift => shift.date === date,
          )}

          categories={categories}

          roles={roles}

          isOpen

          onClick={() =>
            onCellClick(date)
          }

          employeeId={null}

          dragDisabled={dragDisabled}

          onShiftDrop={onShiftDrop}

          onCategoryDrop={onCategoryDrop}

          hintShiftId={hintShiftId}

          hintConflictShiftIds={hintConflictShiftIds}
          showShiftOrigins={showShiftOrigins}
        />

      ))}

    </tr>
  )
}
