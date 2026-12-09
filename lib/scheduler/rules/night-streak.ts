
import type {
  Shift,
  ShiftCategory,
} from '@/lib/types'

import type {
  NormalTimeOfDay,
} from './daily-combination'


export const MAX_CONSECUTIVE_NIGHT_DAYS = 2
export const MAX_CONSECUTIVE_NOON_DAYS = 3
export const MAX_CONSECUTIVE_LATE_DAYS = 5


type StreakTimeOfDay = 'noon' | 'night'

export type StreakRejectionReason =
  | 'CONSECUTIVE_NIGHT_LIMIT'
  | 'CONSECUTIVE_NOON_LIMIT'
  | 'CONSECUTIVE_LATE_LIMIT'


function addDays(
  date: string,
  amount: number,
): string {
  const value = new Date(`${date}T00:00:00`)

  value.setDate(value.getDate() + amount)

  const year = value.getFullYear()

  const month = String(
    value.getMonth() + 1,
  ).padStart(2, '0')

  const day = String(
    value.getDate(),
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}


/**
 * Check whether an employee works any of the
 * specified shift types on a particular date.
 *
 * Both regular and classified special shifts count.
 */
function hasMatchingShiftOnDate(
  employeeId: number,
  date: string,
  shifts: Shift[],
  categories: ShiftCategory[],
  timeOfDays: StreakTimeOfDay[],
): boolean {
  return shifts.some(shift => {
    if (
      shift.employeeId !== employeeId ||
      shift.date !== date
    ) {
      return false
    }

    const category = categories.find(
      category => category.id === shift.categoryId,
    )

    if (!category) {
      return false
    }

    const isWorkingCategory =
      category.type === 'regular' ||
      category.type === 'special'

    return (
      isWorkingCategory &&
      timeOfDays.some(
        time => time === category.timeOfDay,
      )
    )
  })
}


/**
 * Count consecutive matching days around a proposed
 * assignment.
 *
 * Scan both backward and forward because repair
 * and optimization may insert shifts between
 * existing assignments.
 */
function countConsecutiveDays(
  employeeId: number,
  proposedDate: string,
  shifts: Shift[],
  categories: ShiftCategory[],
  timeOfDays: StreakTimeOfDay[],
): number {
  let consecutiveDays = 1

  for (const direction of [-1, 1]) {
    let date = addDays(proposedDate, direction)

    while (
      hasMatchingShiftOnDate(
        employeeId,
        date,
        shifts,
        categories,
        timeOfDays,
      )
    ) {
      consecutiveDays++

      date = addDays(date, direction)
    }
  }

  return consecutiveDays
}


/**
 * Central consecutive shift checker.
 *
 * Night: maximum 2 days
 * Noon: maximum 3 days
 * Noon + Night: maximum 5 days
 */
export function checkShiftStreakRule(
  employeeId: number,
  proposedDate: string,
  proposedTimeOfDay: NormalTimeOfDay,
  shifts: Shift[],
  categories: ShiftCategory[],
) {
  const reasons: StreakRejectionReason[] = []

  let consecutiveNightDays = 0
  let consecutiveNoonDays = 0
  let consecutiveLateDays = 0

  if (proposedTimeOfDay === 'night') {
    consecutiveNightDays = countConsecutiveDays(
      employeeId,
      proposedDate,
      shifts,
      categories,
      ['night'],
    )

    if (
      consecutiveNightDays >
      MAX_CONSECUTIVE_NIGHT_DAYS
    ) {
      reasons.push('CONSECUTIVE_NIGHT_LIMIT')
    }
  }

  if (proposedTimeOfDay === 'noon') {
    consecutiveNoonDays = countConsecutiveDays(
      employeeId,
      proposedDate,
      shifts,
      categories,
      ['noon'],
    )

    if (
      consecutiveNoonDays >
      MAX_CONSECUTIVE_NOON_DAYS
    ) {
      reasons.push('CONSECUTIVE_NOON_LIMIT')
    }
  }

  if (
    proposedTimeOfDay === 'night' ||
    proposedTimeOfDay === 'noon'
  ) {
    consecutiveLateDays = countConsecutiveDays(
      employeeId,
      proposedDate,
      shifts,
      categories,
      ['noon', 'night'],
    )

    if (
      consecutiveLateDays >
      MAX_CONSECUTIVE_LATE_DAYS
    ) {
      reasons.push('CONSECUTIVE_LATE_LIMIT')
    }
  }

  return {
    allowed: reasons.length === 0,
    reasons,
    consecutiveNightDays,
    consecutiveNoonDays,
    consecutiveLateDays,
  }
}


/**
 * Backward compatibility with existing callers.
 */
export function checkNightStreakRule(
  employeeId: number,
  proposedDate: string,
  proposedTimeOfDay: NormalTimeOfDay,
  shifts: Shift[],
  categories: ShiftCategory[],
) {
  const result = checkShiftStreakRule(
    employeeId,
    proposedDate,
    proposedTimeOfDay,
    shifts,
    categories,
  )

  return {
    allowed: !result.reasons.includes(
      'CONSECUTIVE_NIGHT_LIMIT',
    ),
    consecutiveNightDays:
      result.consecutiveNightDays,
  }
}


/**
 * Backward compatibility with existing validation.
 */
export function hasNightStreakViolationAroundDate(
  employeeId: number,
  date: string,
  shifts: Shift[],
  categories: ShiftCategory[],
): boolean {
  if (
    !hasMatchingShiftOnDate(
      employeeId,
      date,
      shifts,
      categories,
      ['night'],
    )
  ) {
    return false
  }

  return (
    countConsecutiveDays(
      employeeId,
      date,
      shifts,
      categories,
      ['night'],
    ) > MAX_CONSECUTIVE_NIGHT_DAYS
  )
}
