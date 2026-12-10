
'use client'

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react'

import type {
  Shift,
  ShiftCategory,
} from '@/lib/types'

import { toast } from 'sonner'

import type {
  ShiftHintResult,
} from '@/lib/scheduler/hints/types'

import {
  analyseShiftHint,
} from '@/app/actions/schedule'

import type {
  HintFilter,
} from '../utils/hint-reason-config'


type UseShiftHintInput = {
  shifts: Shift[]

  startDate: string
  endDate: string

  disabled: boolean

  categories: ShiftCategory[]
}


export function useShiftHint({

  shifts,

  startDate,
  endDate,

  disabled,

  categories,

}: UseShiftHintInput) {


  // ============================================
  // Hint states
  // ============================================

  const [selectedShiftId, setSelectedShiftId] =
    useState<number | null>(null)

  const [hintResult, setHintResult] =
    useState<ShiftHintResult | null>(null)

  const [isAnalysing, setIsAnalysing] =
    useState(false)

  const [hintError, setHintError] =
    useState<string | null>(null)

  const [activeFilter, setActiveFilter] =
    useState<HintFilter | null>(null)


  // ============================================
  // Request tracking
  // ============================================

  const requestIdRef = useRef(0)


  const selectedShift =
    shifts.find(
      shift => shift.id === selectedShiftId,
    ) ?? null


  // ============================================
  // Clear hint
  // ============================================

  const clearHint = useCallback(() => {

    // Invalidate any unfinished request.
    requestIdRef.current++

    setSelectedShiftId(null)

    setHintResult(null)

    setHintError(null)

    setIsAnalysing(false)

    setActiveFilter(null)

  }, [])


  // ============================================
  // Select and analyse
  // ============================================

  async function selectHintShift(
    shiftId: number,
  ) {

    if (disabled) {
      return
    }


    const shift = shifts.find(
      item => item.id === shiftId,
    )


    if (!shift) {
      return
    }

    const category = categories.find(
      item => item.id === shift.categoryId,
    )

    if (!category) {

      toast.warning('Shift category not found.')

      return

    }

    if (category.type !== 'regular') {

      toast.info(
        `Hints are not available for ${category.name} shifts.`,
      )

      return

    }

    if (
      shift.roleId === null ||
      category.timeOfDay === 'none'
    ) {

      toast.info(
        'Hints require a regular shift with an assigned role and time slot.',
      )

      return

    }


    const requestId =
      ++requestIdRef.current


    setSelectedShiftId(shiftId)

    setHintResult(null)

    setHintError(null)

    setIsAnalysing(true)

    setActiveFilter(null)


    try {

      const result = await analyseShiftHint(

        startDate,

        endDate,

        shifts,

        shiftId,

      )


      // Ignore outdated responses.
      if (requestId !== requestIdRef.current) {
        return
      }


      setHintResult(result)

      setActiveFilter(
        result.destinations.length > 0
          ? 'possible'
          : null,
      )


    } catch (error) {

      if (requestId !== requestIdRef.current) {
        return
      }


      console.error('[shift-hint]', error)

      setHintError(
        'Unable to analyse this shift.',
      )


    } finally {

      if (requestId === requestIdRef.current) {

        setIsAnalysing(false)

      }

    }

  }


  // ============================================
  // Invalidate when schedule changes
  // ============================================

  useEffect(() => {

    clearHint()

  }, [
    shifts,
    startDate,
    endDate,
    clearHint,
  ])


  // ============================================
  // Invalidate when workspace becomes busy
  // ============================================

  useEffect(() => {

    if (disabled) {

      clearHint()

    }

  }, [disabled, clearHint])


  // ============================================
  // Invalidate on unmount
  // ============================================

  useEffect(() => {

    return () => {

      requestIdRef.current++

    }

  }, [])


  return {

    selectedShift,

    hintResult,

    hintError,

    isAnalysing,

    selectHintShift,

    clearHint,

    activeFilter,

    setActiveFilter,

  }

}
