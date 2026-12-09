'use client'

import { useState, useTransition, useEffect, } from 'react'
import { useRouter } from 'next/navigation'

import { toast } from 'sonner'
import {
  clearRange,
} from '@/app/actions/schedule'
import { createCategory } from '@/app/actions/data'
import {
  getDatesInRange,
} from '@/lib/scheduler/date/dates'
import {
  type Employee,
  type Location,
  type Role,
  type Shift,
  type ShiftCategory,
} from '@/lib/types'

import {
  exportScheduleToExcel,
} from '@/components/calendar/utils/export-excel'


import {
  ScheduleStatistics,
} from '@/components/calendar/schedule-statistics'

import {
  ScheduleStatus,
} from '@/components/calendar/schedule-status'

import {
  CalendarToolbar,
} from '@/components/calendar/calendar-toolbar'

import {
  ScheduleMatrix,
} from '@/components/calendar/schedule-matrix'

import type {
  CreateCategoryInput,
} from '@/components/calendar/shift-category-dialog'

import {
  ShiftEditDialog,
} from '@/components/calendar/shift-edit-dialog'

import {
  useEmployeeOrder,
} from '@/components/calendar/hooks/use-employee-order'

import {
  useScheduleValidation,
} from '@/components/calendar/hooks/use-schedule-validation'

import {
  useScheduleBuffer,
} from '@/components/calendar/hooks/use-schedule-buffer'

import {
  useScheduleGeneration,
} from '@/components/calendar/hooks/use-schedule-generation'

import {
  useShiftDrag,
} from '@/components/calendar/hooks/use-shift-drag'

import {
  ShiftPalette,
} from '@/components/calendar/shift-palette'


export function CalendarView({
  startDate,
  endDate,
  shifts,
  roles,
  employees,
  locations,
  categories,
  hasTemplates,
  holidays = [],
  onWorkspacePendingChange,
}: {
  startDate: string
  endDate: string
  shifts: Shift[]
  roles: Role[]
  employees: Employee[]
  locations: Location[]
  categories: ShiftCategory[]
  hasTemplates: boolean
  holidays?: { id: number; date: string; name: string }[]
  onWorkspacePendingChange?: (
    pending: boolean,
  ) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()


  // Month Picker State Derivation
  const initialDateObj = new Date(`${startDate}T00:00:00`)
  const [selectedYear, setSelectedYear] = useState(initialDateObj.getFullYear() || 2026)
  const [selectedMonth, setSelectedMonth] = useState(initialDateObj.getMonth() || 0)

  

  // hook declaration
  const {
    bufferedShifts,

    isDirty,
    isSaving,

    addShiftLocal,
    removeShiftLocal,

    updateShiftLocal,

    updateShiftAssignmentLocal,

    appendGeneratedShifts,

    resetWorkspaceBuffer,

    saveWorkspaceChanges: commitWorkspace,

  } = useScheduleBuffer({
    shifts,
    startDate,
    endDate,
  })

  

  const {
    generate,

    isGenerating,

    cancelGeneration,

    generationError,

    generationProgress,

    generationMessage,

    elapsedSeconds,

  } = useScheduleGeneration({

    startDate,

    endDate,

    bufferedShifts,

    appendGeneratedShifts,

  })



  const isWorkspacePending =
    isPending ||
    isSaving ||
    isGenerating

  
  
  const {

    handleShiftDrop,

    handleCategoryDrop,

  } = useShiftDrag({

    shifts: bufferedShifts,

    categories,

    disabled: isWorkspacePending,

    updateShiftLocal,

    addShiftLocal,

  })




  useEffect(() => {

    onWorkspacePendingChange?.(
      isWorkspacePending,
    )

  }, [
    isWorkspacePending,
    onWorkspacePendingChange,
  ])


  useEffect(() => {

    return () => {
      onWorkspacePendingChange?.(false)
    }

  }, [onWorkspacePendingChange])



  const {
    scheduleViolations,
    isValidating,
    validationError,
    violationCount,
    canSave,
  } = useScheduleValidation({
    startDate,
    endDate,
    bufferedShifts,
    isDirty,
  })


  
  const {
    sortedEmployees,

    draggingEmployeeId,

    handleEmployeeDragStart,

    handleEmployeeDragEnd,

    handleEmployeeDrop,

  } = useEmployeeOrder(employees)


  // Custom Modal View Control State
  const [activeModalDate, setActiveModalDate] =
    useState<string | null>(null)

  /**
   * Which matrix row opened the modal?
   *
   * number = one specific employee
   * 'open' = unassigned/open slots only
   * null   = all shifts on that date
   */
  const [
    activeModalEmployeeId,
    setActiveModalEmployeeId,
  ] = useState<number | 'open' | null>(null)


  const activeMonthDaysSequence = getDatesInRange(startDate, endDate)
  

  
  const businessOperationalDays = activeMonthDaysSequence.filter(dateStr => {
    const dateObj = new Date(`${dateStr}T00:00:00`)
    const isDbHoliday = holidays.some(h => h.date === dateStr)
    return dateObj.getDay() !== 0 && dateObj.getDay() !== 6 && !isDbHoliday
  }).length

  // 🌟 2. The month change function is restored to its original state
  function executeMonthViewChange(year: number, monthIdx: number) {
    if (isWorkspacePending) {
      return
    }
    const firstDay = `${year}-${String(monthIdx + 1).padStart(2, '0')}-01`
    const daysInNextMonth = new Date(year, monthIdx + 1, 0).getDate()
    const lastDay = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(daysInNextMonth).padStart(2, '0')}`
    router.push(`/?start=${firstDay}&end=${lastDay}`)
  }

  function closeModal() {
  setActiveModalDate(null)
  setActiveModalEmployeeId(null)
  }



  
  async function handleCreateCategory(
    input: CreateCategoryInput,
  ) {

    await createCategory(input)

    router.refresh()
  }
  
  function saveWorkspaceChanges() {

    if (!canSave || isWorkspacePending) {
      return
    }

    startTransition(async () => {
      await commitWorkspace()
    })
  }

  function clear() {
    startTransition(async () => {
      await clearRange(startDate, endDate)
      router.refresh()
      toast.success('Cleared schedule for this range')
    })
  }
  
  function exportToExcel() {
    try {

      exportScheduleToExcel({
        employees: sortedEmployees,

        shifts: bufferedShifts,

        categories,

        dates: activeMonthDaysSequence,

        businessOperationalDays,

        year: selectedYear,

        month: selectedMonth,
      })

      toast.success(
        'Excel file generated and downloading!',
      )

    } catch (error) {

      console.error(
        'Failed to export schedule:',
        error,
      )

      toast.error(
        'Failed to export Excel file',
      )
    }
  }


  return (
    <div className="flex flex-col gap-4 relative">
      
      
      <CalendarToolbar

        selectedMonth={selectedMonth}
        selectedYear={selectedYear}

        isDirty={isDirty}
        isPending={isWorkspacePending}
        isValidating={isValidating}

        violationCount={scheduleViolations.length}
        shiftCount={bufferedShifts.length}
        hasTemplates={hasTemplates}

        canSave={canSave}
        isGenerating={isGenerating}

        onMonthChange={nextMonth => {
          setSelectedMonth(nextMonth)

          executeMonthViewChange(
            selectedYear,
            nextMonth,
          )
        }}

        onYearChange={nextYear => {
          setSelectedYear(nextYear)

          executeMonthViewChange(
            nextYear,
            selectedMonth,
          )
        }}

        onReset={resetWorkspaceBuffer}

        onSave={saveWorkspaceChanges}

        onClear={clear}

        onGenerate={generate}

        onExport={exportToExcel}

      />


      
      
      <ScheduleStatus

        isDirty={isDirty}

        onCancelGeneration={cancelGeneration}

        isValidating={isValidating}

        violationCount={violationCount}

        validationError={validationError}

        isGenerating={isGenerating}

        generationError={generationError}

        generationProgress={generationProgress}

        generationMessage={generationMessage}

        elapsedSeconds={elapsedSeconds}

      />

      
      
      <ShiftPalette
        categories={categories}
        locations={locations}
        roles={roles}
        disabled={isWorkspacePending}
        onDeleteShift={shiftId => {
          if (isWorkspacePending) {
            return
          }
          removeShiftLocal(shiftId)
        }}

      />


      
      {/* Main schedule spreadsheet */}
      <ScheduleMatrix
        employees={sortedEmployees}

        dates={activeMonthDaysSequence}

        shifts={bufferedShifts}

        categories={categories}

        roles={roles}

        holidays={holidays}

        violations={scheduleViolations}

        draggingEmployeeId={
          draggingEmployeeId
        }

        
        onDateClick={date => {

          if (isWorkspacePending) {
            return
          }

          setActiveModalDate(date)
          setActiveModalEmployeeId(null)
        }}

        onEmployeeCellClick={(
          employeeId,
          date,
        ) => {

          if (isWorkspacePending) {
            return
          }

          setActiveModalDate(date)
          setActiveModalEmployeeId(employeeId)
        }}

        onOpenCellClick={date => {

          if (isWorkspacePending) {
            return
          }

          setActiveModalDate(date)
          setActiveModalEmployeeId('open')
        }}



        onEmployeeDragStart={employeeId => {
          if (isWorkspacePending) {
            return
          }

          handleEmployeeDragStart(employeeId)
        }}

        onEmployeeDragEnd={handleEmployeeDragEnd}

      
        onEmployeeDrop={(employeeId, position) => {

          if (isWorkspacePending) {
            return
          }

          handleEmployeeDrop(
            employeeId,
            position,
          )

        }}

        dragDisabled={isWorkspacePending}

        onShiftDrop={handleShiftDrop}

        onCategoryDrop={handleCategoryDrop}

        
      />

      
      {/* Monthly schedule statistics */}
      <ScheduleStatistics
        employees={sortedEmployees}
        shifts={bufferedShifts}
        categories={categories}
        dates={activeMonthDaysSequence}
        businessOperationalDays={
          businessOperationalDays
        }
      />


      
      {/* Shift editing dialog */}
      {activeModalDate && !isWorkspacePending && (
        <ShiftEditDialog

          key={`${activeModalDate}:${activeModalEmployeeId}`}

          date={activeModalDate}

          employeeId={
            activeModalEmployeeId
          }

          employees={sortedEmployees}

          shifts={bufferedShifts}

          categories={categories}

          roles={roles}

          locations={locations}

          holidays={holidays}

          isPending={isWorkspacePending}

          onClose={closeModal}

          onAssignShift={
            updateShiftAssignmentLocal
          }

          onRemoveShift={
            removeShiftLocal
          }

          onAddShift={
            addShiftLocal
          }

          onCreateCategory={
            handleCreateCategory
          }
        />
      )}


    </div>
  )
}