
'use client'

import {
  useState,
  useRef,
  useEffect,
} from 'react'

import { toast } from 'sonner'

import type { Shift } from '@/lib/types'

import type {
  SchedulerProgress,
} from '@/lib/scheduler/progress'

import {
  streamScheduleGeneration,
} from '@/components/calendar/utils/generation-stream'


type ResolvedLockedRole = {
  shiftId: number
  roleId: number | null
}


type UseScheduleGenerationInput = {
  startDate: string

  endDate: string

  bufferedShifts: Shift[]

  appendGeneratedShifts: (
    generated: Omit<Shift, 'id'>[],
    resolvedLockedRoles: ResolvedLockedRole[],
  ) => void
}


export function useScheduleGeneration({
  startDate,
  endDate,
  bufferedShifts,
  appendGeneratedShifts,
}: UseScheduleGenerationInput) {

  // ============================================
  // Generation states
  // ============================================

  const [isGenerating, setIsGenerating] =
    useState(false)

  const [generationError, setGenerationError] =
    useState<string | null>(null)

  const [generationProgress, setGenerationProgress] =
    useState<SchedulerProgress | null>(null)

  const [generationMessage, setGenerationMessage] =
    useState<string | null>(null)

  const [elapsedSeconds, setElapsedSeconds] =
    useState(0)


  // ============================================
  // Internal references
  // ============================================

  const generationLock =
    useRef(false)

  const abortControllerRef =
    useRef<AbortController | null>(null)

  const startedAtRef =
    useRef<number | null>(null)


  // ============================================
  // Elapsed time counter
  // ============================================

  useEffect(() => {

    if (!isGenerating) {
      return
    }


    const interval = setInterval(() => {

      if (startedAtRef.current === null) {
        return
      }

      setElapsedSeconds(
        Math.floor(
          (Date.now() - startedAtRef.current) /
          1000,
        ),
      )

    }, 250)


    return () => {
      clearInterval(interval)
    }

  }, [isGenerating])


  // ============================================
  // Cleanup on unmount
  // ============================================

  useEffect(() => {

    return () => {

      abortControllerRef.current?.abort()

    }

  }, [])


  // ============================================
  // Generate schedule
  // ============================================

  async function generate() {

    if (generationLock.current) {
      return
    }

    generationLock.current = true


    const controller =
      new AbortController()

    abortControllerRef.current =
      controller

    startedAtRef.current =
      Date.now()


    // Reset previous generation state.
    setIsGenerating(true)

    setGenerationError(null)

    setGenerationProgress(null)

    setGenerationMessage(
      'Connecting to scheduler...',
    )

    setElapsedSeconds(0)


    try {

      const result =
        await streamScheduleGeneration({

          startDate,

          endDate,

          bufferedShifts,

          signal: controller.signal,


          // Handle real-time server events.
          onEvent: event => {

            if (controller.signal.aborted) {
              return
            }


            switch (event.type) {

              case 'loading':

                setGenerationMessage(
                  event.message,
                )

                break


              case 'progress':

                setGenerationProgress(
                  event.progress,
                )

                setGenerationMessage(null)

                break


              case 'result':

                setGenerationMessage(
                  'Applying generated schedule...',
                )

                break


              case 'error':

                setGenerationError(
                  event.message,
                )

                break
            }
          },
        })


      if (controller.signal.aborted) {
        return
      }


      // Preserve existing manual assignments.
      appendGeneratedShifts(
        result.shifts,

        result.resolvedLockedRoles,
      )


      // Display generation outcome.
      if (result.open > 0) {

        toast.warning(
          `Generated ${result.total} shifts — ${result.open} could not be filled in sandbox preview.`,
        )

      } else {

        toast.success(
          `Generated ${result.total} shifts in sandbox draft mode!`,
        )

      }

    } catch (error) {

      if (controller.signal.aborted) {
        return
      }


      const message =
        error instanceof Error

          ? error.message

          : 'Failed to generate schedule'


      setGenerationError(message)

      toast.error(message)

      console.error(
        '[schedule-generation]',
        error,
      )

    } finally {

      if (startedAtRef.current !== null) {

        setElapsedSeconds(
          Math.floor(
            (Date.now() - startedAtRef.current) /
            1000,
          ),
        )

      }


      generationLock.current = false

      abortControllerRef.current = null

      startedAtRef.current = null


      setIsGenerating(false)

      setGenerationMessage(null)

    }
  }

  
  function cancelGeneration() {

    const controller =
      abortControllerRef.current

    if (!controller || controller.signal.aborted) {
      return
    }

    controller.abort()

    setGenerationMessage(
      'Cancelling generation...',
    )

    toast.info(
      'Schedule generation cancelled',
    )
  }


  // ============================================
  // Public interface
  // ============================================

  return {

    generate,

    cancelGeneration,

    isGenerating,

    generationError,

    generationProgress,

    generationMessage,

    elapsedSeconds,

  }
}
