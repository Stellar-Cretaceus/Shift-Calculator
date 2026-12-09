
export const SHIFT_DRAG_TYPE =
  'application/x-scheduler-shift'


export type ShiftDropTarget = {
  employeeId: number | null
  date: string
}


export type ShiftDragData = {
  shiftId: number
}


export function writeShiftDragData(
  dataTransfer: DataTransfer,
  shiftId: number,
) {

  const data: ShiftDragData = {
    shiftId,
  }

  dataTransfer.effectAllowed = 'move'

  dataTransfer.setData(
    SHIFT_DRAG_TYPE,
    JSON.stringify(data),
  )
}


export function readShiftDragData(
  dataTransfer: DataTransfer,
): ShiftDragData | null {

  try {

    const raw =
      dataTransfer.getData(
        SHIFT_DRAG_TYPE,
      )

    if (!raw) {
      return null
    }

    const data = JSON.parse(raw)

    if (!Number.isSafeInteger(data.shiftId)) {
      return null
    }

    return {
      shiftId: data.shiftId,
    }

  } catch {

    return null

  }
}


export function isShiftDrag(
  dataTransfer: DataTransfer,
): boolean {

  return Array.from(
    dataTransfer.types,
  ).includes(SHIFT_DRAG_TYPE)

}


export const CATEGORY_DRAG_TYPE =
  'application/x-scheduler-category'


export type CategoryDragData = {
  categoryId: number

  locationId: number

  roleId: number | null
}


export function writeCategoryDragData(

  dataTransfer: DataTransfer,

  data: CategoryDragData,

) {

  dataTransfer.effectAllowed = 'copy'

  dataTransfer.setData(

    CATEGORY_DRAG_TYPE,

    JSON.stringify(data),

  )
}


export function readCategoryDragData(

  dataTransfer: DataTransfer,

): CategoryDragData | null {

  try {

    const raw =
      dataTransfer.getData(
        CATEGORY_DRAG_TYPE,
      )

    if (!raw) {
      return null
    }


    const data = JSON.parse(raw)


    if (
      !Number.isSafeInteger(data.categoryId) ||

      !Number.isSafeInteger(data.locationId) ||

      (
        data.roleId !== null &&
        !Number.isSafeInteger(data.roleId)
      )
    ) {
      return null
    }


    return {
      categoryId: data.categoryId,

      locationId: data.locationId,

      roleId: data.roleId,
    }

  } catch {

    return null

  }
}


export function isCategoryDrag(

  dataTransfer: DataTransfer,

): boolean {

  return Array.from(
    dataTransfer.types,
  ).includes(CATEGORY_DRAG_TYPE)

}


export function isScheduleDrag(

  dataTransfer: DataTransfer,

): boolean {

  return (
    isShiftDrag(dataTransfer) ||
    isCategoryDrag(dataTransfer)
  )

}


export const EMPLOYEE_DRAG_TYPE =
  'application/x-scheduler-employee'


export type EmployeeDropPosition =
  'before' | 'after'


export function writeEmployeeDragData(
  dataTransfer: DataTransfer,
  employeeId: number,
) {

  dataTransfer.effectAllowed = 'move'

  dataTransfer.setData(
    EMPLOYEE_DRAG_TYPE,
    String(employeeId),
  )
}


export function isEmployeeDrag(
  dataTransfer: DataTransfer,
): boolean {

  return Array.from(
    dataTransfer.types,
  ).includes(EMPLOYEE_DRAG_TYPE)

}

