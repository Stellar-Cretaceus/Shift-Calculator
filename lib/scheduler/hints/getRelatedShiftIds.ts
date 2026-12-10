
import type {
  Shift,
  ShiftCategory,
} from '@/lib/types'

import type {
  AssignmentRejectionReason,
} from '../rules/canAssign'


type GetRelatedShiftIdsInput = {
  reason: AssignmentRejectionReason

  employeeId: number

  shift: Shift

  workingShifts: Shift[]

  categories: ShiftCategory[]
}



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


function isWorkingCategory(
  category?: ShiftCategory,
): boolean {

  return (
    category?.type === 'regular' ||
    category?.type === 'special'
  )

}


function getTimeOfDay(
  category?: ShiftCategory,
) {

  if (
    category?.type === 'special' &&
    category.timeOfDay === 'none'
  ) {
    return 'morning'
  }

  return category?.timeOfDay

}


/**
 * Collect shifts from a continuous streak
 * surrounding the proposed date.
 */
function collectContinuousShifts(

  date: string,

  getMatchingShifts: (
    date: string,
  ) => Shift[],

): Shift[] {

  const collected = [
    ...getMatchingShifts(date),
  ]


  for (const direction of [-1, 1]) {

    let cursor = addDays(date, direction)

    while (true) {

      const matchingShifts =
        getMatchingShifts(cursor)

      if (matchingShifts.length === 0) {
        break
      }

      collected.push(...matchingShifts)

      cursor = addDays(cursor, direction)

    }

  }


  return collected

}



export function getRelatedShiftIds({

  reason,

  employeeId,

  shift,

  workingShifts,

  categories,

}: GetRelatedShiftIdsInput): number[] {


  const categoryMap = new Map(
    categories.map(category => [
      category.id,
      category,
    ]),
  )


  const targetCategory =
    categoryMap.get(shift.categoryId)


  const targetTime =
    getTimeOfDay(targetCategory)


  // Never include the selected shift itself.

  const existingShifts =
    workingShifts.filter(
      item => item.id !== shift.id,
    )


  const employeeShifts =
    existingShifts.filter(
      item => item.employeeId === employeeId,
    )


  function getShiftsOnDate(date: string) {

    return employeeShifts.filter(
      item => item.date === date,
    )

  }


  function getWorkOnDate(date: string) {

    return getShiftsOnDate(date).filter(
      item =>
        isWorkingCategory(
          categoryMap.get(item.categoryId),
        ),
    )

  }


  const today = getShiftsOnDate(shift.date)

  const todayWork = getWorkOnDate(shift.date)

  const yesterday = addDays(shift.date, -1)

  const tomorrow = addDays(shift.date, 1)


  let related: Shift[] = []


  switch (reason) {


    // ==========================================
    // OFF / Vacation / Special shift
    // ==========================================

    case 'BLOCKED_BY_LOCKED_SHIFT':

      related = today.filter(item => {

        const category =
          categoryMap.get(item.categoryId)

        return (

          category?.type === 'off' ||

          category?.type === 'vacation' ||

          (
            category?.type === 'special' &&
            category.timeOfDay === targetTime
          )

        )

      })

      break


    // ==========================================
    // Same-day shift combination
    // ==========================================

    case 'DAILY_COMBINATION_VIOLATION': {

      const normalWork = todayWork.filter(item => {

        const time = getTimeOfDay(
          categoryMap.get(item.categoryId),
        )

        return (
          time === 'morning' ||
          time === 'noon' ||
          time === 'night'
        )

      })


      if (normalWork.length >= 2) {

        related = normalWork

      } else {

        related = normalWork.filter(item => {

          const time = getTimeOfDay(
            categoryMap.get(item.categoryId),
          )

          return (

            time === targetTime ||

            (
              time === 'noon' &&
              targetTime === 'night'
            ) ||

            (
              time === 'night' &&
              targetTime === 'noon'
            )

          )

        })

      }

      break

    }


    // ==========================================
    // Night -> Morning
    // ==========================================

    case 'SHIFT_SEQUENCE_VIOLATION':

      if (targetTime === 'morning') {

        related = getWorkOnDate(yesterday)
          .filter(item =>
            getTimeOfDay(
              categoryMap.get(item.categoryId),
            ) === 'night',
          )

      } else if (targetTime === 'night') {

        related = getWorkOnDate(tomorrow)
          .filter(item =>
            getTimeOfDay(
              categoryMap.get(item.categoryId),
            ) === 'morning',
          )

      }

      break


    // ==========================================
    // Consecutive double shifts
    // ==========================================

    case 'CONSECUTIVE_DOUBLE_SHIFT': {

      const previousWork =
        getWorkOnDate(yesterday)

      const nextWork =
        getWorkOnDate(tomorrow)


      related = [

        ...todayWork,

        ...(
          previousWork.length >= 2
            ? previousWork
            : []
        ),

        ...(
          nextWork.length >= 2
            ? nextWork
            : []
        ),

      ]

      break

    }


    // ==========================================
    // Fatigue / continuous workload
    // ==========================================

    case 'FATIGUE_REST_REQUIRED':

      related = collectContinuousShifts(

        shift.date,

        date => {

          const hasRest =
            getShiftsOnDate(date).some(item => {

              const category =
                categoryMap.get(item.categoryId)

              return (
                category?.type === 'off' ||
                category?.type === 'vacation'
              )

            })


          if (hasRest) {
            return []
          }

          return getWorkOnDate(date)

        },

      )

      break


    // ==========================================
    // Consecutive shift streaks
    // ==========================================

    case 'CONSECUTIVE_NIGHT_LIMIT':

    case 'CONSECUTIVE_NOON_LIMIT':

    case 'CONSECUTIVE_LATE_LIMIT':

      related = collectContinuousShifts(

        shift.date,

        date =>
          getWorkOnDate(date).filter(item => {

            const time = getTimeOfDay(
              categoryMap.get(item.categoryId),
            )


            if (
              reason === 'CONSECUTIVE_NIGHT_LIMIT'
            ) {
              return time === 'night'
            }


            if (
              reason === 'CONSECUTIVE_NOON_LIMIT'
            ) {
              return time === 'noon'
            }


            return (
              time === 'noon' ||
              time === 'night'
            )

          }),

      )

      break


    // ==========================================
    // Template block conflicts
    // ==========================================

    case 'ROLE_SLOT_FULL':

    case 'ALREADY_ASSIGNED_TO_BLOCK':

    case 'PAIRING_DEAD_END':

      related = existingShifts.filter(item => {

        const sameBlock =

          item.date === shift.date &&

          item.locationId === shift.locationId &&

          item.categoryId === shift.categoryId &&

          item.employeeId !== null


        if (!sameBlock) {
          return false
        }


        if (reason === 'ROLE_SLOT_FULL') {

          return item.roleId === shift.roleId

        }


        if (
          reason === 'ALREADY_ASSIGNED_TO_BLOCK'
        ) {

          return item.employeeId === employeeId

        }


        return true

      })

      break


    // ==========================================
    // Employee-level rejection
    // ==========================================

    default:

      related = []

  }


  return Array.from(

    new Set(
      related.map(item => item.id),
    ),

  )

}
