
'use client'

import {
  useState,
  useEffect,
} from 'react'

import type { Shift } from '@/lib/types'

import type {
  ScheduleViolation,
} from '@/lib/scheduler/validation/validateSchedule'

import {
  validateBufferedRange,
} from '@/app/actions/schedule'


type UseScheduleValidationInput = {
  startDate: string
  endDate: string

  bufferedShifts: Shift[]

  isDirty: boolean
}


const VALIDATION_DEBOUNCE_MS = 300


export function useScheduleValidation({
  startDate,
  endDate,
  bufferedShifts,
  isDirty,
}: UseScheduleValidationInput) {

  const [
    scheduleViolations,
    setScheduleViolations,
  ] = useState<ScheduleViolation[]>([])

  const [
    isValidating,
    setIsValidating,
  ] = useState(false)

  const [
    validationError,
    setValidationError,
  ] = useState<string | null>(null)


  // ============================================
  // Automatic schedule validation
  // ============================================

  useEffect(() => {

    // No unsaved changes to validate.
    if (!isDirty || bufferedShifts.length === 0) {

      setScheduleViolations([])
      setIsValidating(false)
      setValidationError(null)

      return
    }


    // Prevent outdated requests from
    // updating the current validation state.
    let cancelled = false


    // Mark as validating immediately,
    // including the debounce period.
    setIsValidating(true)
    setValidationError(null)


    const timer = window.setTimeout(
      async () => {

        try {

          const result =
            await validateBufferedRange(
              startDate,
              endDate,
              bufferedShifts,
            )


          if (cancelled) {
            return
          }


          setScheduleViolations(
            result.violations,
          )

        } catch (error) {

          if (cancelled) {
            return
          }

          console.error(
            '[schedule-validation]',
            error,
          )

          setValidationError(
            'Unable to validate the current schedule.',
          )

        } finally {

          if (!cancelled) {
            setIsValidating(false)
          }

        }
      },

      VALIDATION_DEBOUNCE_MS,
    )


    // Cleanup when the schedule changes
    // or the component is unmounted.
    return () => {

      cancelled = true

      window.clearTimeout(timer)

    }

  }, [
    bufferedShifts,
    startDate,
    endDate,
    isDirty,
  ])


  // ============================================
  // Derived validation state
  // ============================================

  const violationCount =
    scheduleViolations.length

  const hasViolations =
    violationCount > 0

  const canSave =
    !isValidating &&
    !hasViolations &&
    validationError === null


  // ============================================
  // Public hook interface
  // ============================================

  return {
    scheduleViolations,

    isValidating,

    validationError,

    violationCount,

    hasViolations,

    canSave,
  }
}
