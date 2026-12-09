
import * as XLSX from 'xlsx'

import type {
  Employee,
  Shift,
  ShiftCategory,
} from '@/lib/types'

import {
  calculateEmployeeStatistics,
} from './schedule-statistics'


type ExportScheduleInput = {
  employees: Employee[]

  shifts: Shift[]

  categories: ShiftCategory[]

  dates: string[]

  businessOperationalDays: number

  year: number

  month: number
}


/**
 * Export the current schedule and employee
 * statistics into an Excel spreadsheet.
 *
 * Month uses a zero-based index (0 = January).
 */
export function exportScheduleToExcel({
  employees,
  shifts,
  categories,
  dates,
  businessOperationalDays,
  year,
  month,
}: ExportScheduleInput): void {

  const categoryById = new Map(
    categories.map(category => [
      category.id,
      category,
    ]),
  )


  // ============================================
  // COLUMN HEADERS
  // ============================================

  const headers = [
    'Staff Name',

    ...dates.map(date =>
      new Date(`${date}T00:00:00`)
        .getDate()
        .toString(),
    ),

    ...categories.map(category =>
      category.name,
    ),

    'Natural OFF',
    'Total OFF Days',
    'Total Working Days',
    'OT Shifts',
  ]


  // ============================================
  // EMPLOYEE ROWS
  // ============================================

  const rows = employees.map(employee => {

    const employeeShifts = shifts.filter(
      shift =>
        shift.employeeId === employee.id,
    )


    // Daily schedule cells
    const dayCells = dates.map(date => {

      const dayShifts = employeeShifts.filter(
        shift => shift.date === date,
      )

      return (
        dayShifts.map(shift =>
          categoryById.get(
            shift.categoryId,
          )?.abbreviation || shift.roleId,
        ).join(', ') || '-'
      )
    })


    // Reuse shared statistics calculation
    const statistics =
      calculateEmployeeStatistics({
        employeeId: employee.id,
        dates,
        shifts,
        categories,
        businessOperationalDays,
      })


    const categoryTotals = categories.map(
      category =>
        statistics.categoryCounters[
          category.id
        ],
    )


    return [
      employee.name,

      ...dayCells,

      ...categoryTotals,

      statistics.naturalOffDays,

      statistics.totalOffDays,

      statistics.totalWorkingDays,

      statistics.otShifts,
    ]
  })


  // ============================================
  // GENERATE EXCEL WORKBOOK
  // ============================================

  const worksheet =
    XLSX.utils.aoa_to_sheet([
      headers,
      ...rows,
    ])

  const workbook =
    XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Duty Schedule',
  )


  const fileName =
    `Schedule_${year}_${month + 1}.xlsx`

  XLSX.writeFile(
    workbook,
    fileName,
  )
}
