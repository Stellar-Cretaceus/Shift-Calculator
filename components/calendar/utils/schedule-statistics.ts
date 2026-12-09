
import type {
  Shift,
  ShiftCategory,
} from '@/lib/types'


export type EmployeeScheduleStatistics = {
  categoryCounters: Record<number, number>

  lockedOffDays: number

  naturalOffDays: number

  totalOffDays: number

  totalWorkingDays: number

  otShifts: number
}


type CalculateStatisticsInput = {
  employeeId: number

  dates: string[]

  shifts: Shift[]

  categories: ShiftCategory[]

  businessOperationalDays: number
}


/**
 * Calculate schedule statistics for one employee
 * within the selected date range.
 *
 * Shared by:
 * - Monthly Duty Allocation Audit
 * - Excel export
 */
export function calculateEmployeeStatistics({
  employeeId,
  dates,
  shifts,
  categories,
  businessOperationalDays,
}: CalculateStatisticsInput): EmployeeScheduleStatistics {

  const categoryCounters: Record<number, number> = {}

  for (const category of categories) {
    categoryCounters[category.id] = 0
  }

  const categoryById = new Map(
    categories.map(category => [
      category.id,
      category,
    ]),
  )

  const employeeShifts = shifts.filter(
    shift => shift.employeeId === employeeId,
  )

  let lockedOffDays = 0
  let naturalOffDays = 0
  let totalWorkingDays = 0


  for (const date of dates) {

    const dayShifts = employeeShifts.filter(
      shift => shift.date === date,
    )

    const hasExplicitRest = dayShifts.some(
      shift => {

        const category =
          categoryById.get(shift.categoryId)

        return (
          category?.type === 'vacation' ||
          category?.type === 'off'
        )
      },
    )


    if (hasExplicitRest) {
      lockedOffDays++
    } else if (dayShifts.length === 0) {
      naturalOffDays++
    }


    for (const shift of dayShifts) {

      const category =
        categoryById.get(shift.categoryId)

      if (!category) {
        continue
      }

      categoryCounters[category.id]++

      if (
        category.type !== 'vacation' &&
        category.type !== 'off'
      ) {
        totalWorkingDays++
      }
    }
  }


  const totalOffDays =
    lockedOffDays + naturalOffDays

  const otShifts = Math.max(
    0,
    totalWorkingDays - businessOperationalDays,
  )


  return {
    categoryCounters,

    lockedOffDays,

    naturalOffDays,

    totalOffDays,

    totalWorkingDays,

    otShifts,
  }
}
