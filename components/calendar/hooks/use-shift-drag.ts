
'use client'

import { toast } from 'sonner'

import type { Shift } from '@/lib/types'

import type {
  ShiftDropTarget,
  CategoryDragData,
} from '../utils/shift-drag-data'


type UseShiftDragInput = {

  shifts: Shift[]

  categories: {
    id: number
    type: string
  }[]

  disabled: boolean

  updateShiftLocal: (
    shiftId: number,
    changes: Partial<Omit<Shift, 'id'>>,
  ) => void

  addShiftLocal: (
    shift: Omit<Shift, 'id'>,
  ) => void

}


export function useShiftDrag({

  shifts,

  categories,

  disabled,

  updateShiftLocal,

  addShiftLocal

}: UseShiftDragInput) {


  function handleShiftDrop(

    shiftId: number,

    target: ShiftDropTarget,

  ) {

    if (disabled) {
      return
    }


    // Find the original shift.
    const shift =
      shifts.find(
        item => item.id === shiftId,
      )

    if (!shift) {
      return
    }


    // Ignore drops into the original cell.
    if (
      shift.employeeId === target.employeeId &&
      shift.date === target.date
    ) {
      return
    }


    const category =
      categories.find(
        item => item.id === shift.categoryId,
      )


    // Prevent unassigning vacation or OFF shifts.
    if (
      target.employeeId === null &&
      (
        category?.type === 'vacation' ||
        category?.type === 'off'
      )
    ) {

      toast.error(
        'Vacation and OFF shifts must belong to an employee.',
      )

      return
    }


    // Move the shift inside the workspace.
    updateShiftLocal(

      shiftId,

      {
        employeeId: target.employeeId,

        date: target.date,
      },

    )

  }


  function handleCategoryDrop(

    data: CategoryDragData,

    target: ShiftDropTarget,

  ) {

    if (disabled) {
      return
    }


    const category =
      categories.find(
        item => item.id === data.categoryId,
      )


    if (!category) {
      return
    }


    const isNonWorking =
      category.type === 'vacation' ||
      category.type === 'off'


    if (
      isNonWorking &&
      target.employeeId === null
    ) {

      toast.error(
        'Vacation and OFF shifts must belong to an employee.',
      )

      return
    }


    // Prevent accidentally creating an identical shift.
    const duplicate =
      shifts.some(shift =>

        shift.employeeId === target.employeeId &&

        shift.date === target.date &&

        shift.categoryId === data.categoryId &&

        shift.locationId === data.locationId &&

        shift.roleId === (
          isNonWorking ? null : data.roleId
        ),

      )


    if (duplicate) {

      toast.warning(
        'This shift already exists in the cell.',
      )

      return
    }


    addShiftLocal({

      employeeId:
        target.employeeId,

      date:
        target.date,

      categoryId:
        data.categoryId,

      locationId:
        data.locationId,

      roleId:
        isNonWorking
          ? null
          : data.roleId,

    })

  }


  


  return {
    handleShiftDrop,
    handleCategoryDrop,
  }
}
