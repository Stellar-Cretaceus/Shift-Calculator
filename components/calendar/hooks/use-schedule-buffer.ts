
'use client'

import {
  useState,
  useEffect,
} from 'react'

import { useRouter } from 'next/navigation'

import { toast } from 'sonner'

import type { Shift } from '@/lib/types'

import {
  commitBufferedShifts,
} from '@/app/actions/schedule'


type UseScheduleBufferInput = {
  shifts: Shift[]

  startDate: string
  endDate: string
}


export function useScheduleBuffer({
  shifts,
  startDate,
  endDate,
}: UseScheduleBufferInput) {

  const router = useRouter()


  // ============================================
  // Workspace states
  // ============================================

  const [bufferedShifts, setBufferedShifts] =
    useState<Shift[]>(shifts)

  const [isDirty, setIsDirty] =
    useState(false)

  const [isSaving, setIsSaving] =
    useState(false)


  // ============================================
  // Synchronize with database
  // ============================================

  useEffect(() => {

    setBufferedShifts(shifts)

    setIsDirty(false)

  }, [shifts, startDate, endDate])


  // ============================================
  // Add one shift
  // ============================================

  function addShiftLocal(
    shift: Omit<Shift, 'id'>,
  ) {

    setBufferedShifts(previous => {

      const temporaryId =
        previous.reduce(
          (minimum, existingShift) =>
            Math.min(
              minimum,
              existingShift.id,
            ),
          0,
        ) - 1


      return [
        ...previous,
        {
          ...shift,
          id: temporaryId,
          origin: 'manual',
        },
      ]

    })

    setIsDirty(true)
  }


  // ============================================
  // Remove one shift
  // ============================================

  function removeShiftLocal(
    shiftId: number,
  ) {

    setBufferedShifts(previous =>
      previous.filter(
        shift => shift.id !== shiftId,
      ),
    )

    setIsDirty(true)

    toast.success(
      'Shift slot removed from layout buffer',
    )
  }


  // ============================================
  // Update shift properties
  // ============================================

  function updateShiftLocal(
    shiftId: number,

    changes: Partial<Omit<Shift, 'id'>>,
  ) {

    setBufferedShifts(previous =>
      previous.map(shift =>

        shift.id === shiftId

          ? {
              ...shift,
              ...changes,
            }

          : shift,

      ),
    )

    setIsDirty(true)
  }


  // ============================================
  // Reassign an existing shift
  // ============================================

  function updateShiftAssignmentLocal(
    shiftId: number,
    employeeValue: string,
  ) {

    const employeeId =
      !employeeValue ||
      employeeValue === 'open'

        ? null

        : Number(employeeValue)


    updateShiftLocal(
      shiftId,
      { employeeId },
    )
  }


  // ============================================
  // Append generated shifts
  // ============================================

  function appendGeneratedShifts(
    generated: Omit<Shift, 'id'>[],

    resolvedLockedRoles: {
      shiftId: number
      roleId: number | null
    }[] = [],
  ) {

    const resolvedRoleMap = new Map(
      resolvedLockedRoles.map(item => [
        item.shiftId,
        item.roleId,
      ]),
    )


    setBufferedShifts(previous => {

      const lowestExistingId =
        previous.reduce(
          (lowest, shift) =>
            Math.min(
              lowest,
              shift.id,
            ),
          0,
        )


      // Preserve existing shifts and apply
      // any roles resolved by the scheduler.
      const existingShifts =
        previous.map(shift => {

          const resolvedRoleId =
            resolvedRoleMap.get(shift.id)

          if (resolvedRoleId === undefined) {
            return shift
          }

          return {
            ...shift,
            roleId: resolvedRoleId,
          }
        })


      // Allocate unique temporary IDs.
      const newShifts: Shift[] =
        generated.map((shift, index) => ({

          ...shift,

          id:
            lowestExistingId -
            index -
            1,

          origin: 'generated',

        }))


      return [
        ...existingShifts,
        ...newShifts,
      ]

    })


    setIsDirty(true)
  }


  // ============================================
  // Reset workspace
  // ============================================

  function resetWorkspaceBuffer() {

    setBufferedShifts(shifts)

    setIsDirty(false)

    toast.info(
      'Workspace reset to last saved database state',
    )
  }


  // ============================================
  // Save workspace
  // ============================================

  async function saveWorkspaceChanges() {

    if (!isDirty || isSaving) {
      return
    }

    setIsSaving(true)

    try {

      await commitBufferedShifts(
        startDate,
        endDate,
        bufferedShifts,
      )

      setIsDirty(false)

      toast.success(
        'All scheduling modifications saved to database successfully',
      )

      router.refresh()

    } catch (error) {

      console.error(
        '[schedule-buffer]',
        error,
      )

      toast.error(
        'Error committing workspace matrix',
      )

    } finally {

      setIsSaving(false)

    }
  }


  // ============================================
  // Public hook interface
  // ============================================

  return {
    bufferedShifts,

    isDirty,
    isSaving,

    addShiftLocal,
    removeShiftLocal,

    updateShiftLocal,
    updateShiftAssignmentLocal,

    appendGeneratedShifts,

    resetWorkspaceBuffer,
    saveWorkspaceChanges,
  }
}
