import type { Shift } from '@/lib/types'

import type {
  SchedulerContext,
} from '../context'

import type {
  ShiftBlock,
} from '../types'

import {
  createAssignmentRuleContext,
} from '../context'

import {
  createShiftBlockState,
  seedExistingAssignments,
} from '../generation/blockState'

import {
  canAssign,
  type AssignmentRejectionReason,
} from '../rules/canAssign'

import {
  hasFatigueViolationAroundDate,
} from '../rules/fatigue'

import type {
  ShiftHintResult,
} from './types'

import {
  getRelatedShiftIds,
} from './getRelatedShiftIds'

type FindShiftDestinationsInput = {
  shift: Shift
  context: SchedulerContext
  blocks: ShiftBlock[]
}


export function findShiftDestinations({

  shift,

  context,

  blocks,

}: FindShiftDestinationsInput): ShiftHintResult {


  const result: ShiftHintResult = {

    shiftId: shift.id,

    evaluatedCount: 0,

    destinations: [],

    rejections: [],

  }


  // ============================================
  // Identify the selected category
  // ============================================

  const category = context.categories.find(
    item => item.id === shift.categoryId,
  )


  if (!category) {

    throw new Error('Shift category not found.')

  }


  // V1 supports regular shifts with a known role.

  if (
    category.type !== 'regular' ||
    category.timeOfDay === 'none' ||
    shift.roleId === null
  ) {

    throw new Error(
      'Hints currently support regular shifts with an assigned role.',
    )

  }


  const roleId = shift.roleId


  // ============================================
  // Find the original requirement block
  // ============================================

  const block = blocks.find(
    item =>
      item.date === shift.date &&
      item.categoryId === shift.categoryId &&
      item.locationId === shift.locationId,
  )


  if (
    !block ||
    !block.requirements.some(
      requirement => requirement.roleId === roleId,
    )
  ) {

    throw new Error(
      'This shift does not match a configured requirement.',
    )

  }


  // ============================================
  // Remove the selected shift from simulation
  // ============================================

  const workingWithoutShift =
    context.workingShifts.filter(
      item => item.id !== shift.id,
    )


  const temporaryContext: SchedulerContext = {

    ...context,

    workingShifts: workingWithoutShift,

    // During a direct-move hint, every OTHER
    // assignment must remain where it is.
    lockedShifts: workingWithoutShift,

  }


  // ============================================
  // Rebuild the block without the selected shift
  // ============================================

  const blockState = seedExistingAssignments(

    createShiftBlockState(block),

    workingWithoutShift,

    context.employees,

  )


  const ruleContext =
    createAssignmentRuleContext(
      temporaryContext,
      blockState,
    )


  // Use manual validation semantics.
  ruleContext.blockLockedDates = false


  // ============================================
  // Evaluate each candidate employee
  // ============================================

  for (const employee of context.employees) {


    // Moving to the original employee is a no-op.

    if (employee.id === shift.employeeId) {
      continue
    }


    result.evaluatedCount++


    const check = canAssign(

      employee,

      {
        date: shift.date,
        locationId: shift.locationId,
        categoryId: shift.categoryId,
        roleId,
      },

      ruleContext,

    )


    const reasons =
      new Set<AssignmentRejectionReason>(
        check.reasons,
      )


    // ==========================================
    // Simulate the completed assignment
    // ==========================================

    const proposedShift: Shift = {

      ...shift,

      employeeId: employee.id,

    }


    const proposedSchedule = [

      ...workingWithoutShift,

      proposedShift,

    ]


    // Complete fatigue check, including
    // other generated assignments in the future.

    if (
      hasFatigueViolationAroundDate(

        employee.id,

        shift.date,

        proposedSchedule,

        context.categories,

      )
    ) {

      reasons.add('FATIGUE_REST_REQUIRED')

    }


    // ==========================================
    // Record the candidate result
    // ==========================================

    if (reasons.size === 0) {

      result.destinations.push({

        employeeId: employee.id,

        date: shift.date,

      })

    } else {

      
        result.rejections.push({

            employeeId: employee.id,

            date: shift.date,

            reasons: [...reasons],

            details: [...reasons].map(reason => ({

                reason,

                relatedShiftIds: getRelatedShiftIds({

                reason,

                employeeId: employee.id,

                shift,

                workingShifts: workingWithoutShift,

                categories: context.categories,

                }),

            })),

        })


    }

  }


  return result

}
