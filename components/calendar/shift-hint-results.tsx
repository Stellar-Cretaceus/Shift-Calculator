
'use client'

import { useMemo } from 'react'

import type {
  ShiftHintResult,
} from '@/lib/scheduler/hints/types'

import type {
  AssignmentRejectionReason,
} from '@/lib/scheduler/rules/canAssign'

import {
  HINT_REASON_CONFIG,
  type HintFilter,
} from './utils/hint-reason-config'

import {
  HintReasonChip,
} from './hint-reason-chip'


type ShiftHintResultsProps = {

  result: ShiftHintResult

  activeFilter: HintFilter | null

  onFilterChange: (
    filter: HintFilter | null,
  ) => void

}


export function ShiftHintResults({

  result,

  activeFilter,

  onFilterChange,

}: ShiftHintResultsProps) {


  // ============================================
  // Group rejection reasons
  // ============================================

  const reasonCounts = useMemo(() => {

    const counts = new Map<
      AssignmentRejectionReason,
      number
    >()


    for (const rejection of result.rejections) {

      for (
        const reason of new Set(rejection.reasons)
      ) {

        counts.set(

          reason,

          (counts.get(reason) ?? 0) + 1,

        )

      }

    }


    return Array.from(counts.entries())

  }, [result])


  // ============================================
  // Toggle a filter
  // ============================================

  function toggleFilter(filter: HintFilter) {

    onFilterChange(

      activeFilter === filter
        ? null
        : filter,

    )

  }


  return (

    <div className="
      flex flex-col gap-1.5
    ">


      {result.destinations.length === 0 && (

        <span className="
          text-xs text-muted-foreground
        ">

          No valid direct assignments found.

        </span>

      )}


      <div className="
        flex flex-wrap items-center gap-1.5
      ">


        <HintReasonChip

          label="Possible moves"

          count={result.destinations.length}

          color="#22c55e"

          active={activeFilter === 'possible'}

          onClick={() =>
            toggleFilter('possible')
          }

        />


        {reasonCounts.map(([reason, count]) => {

          const config =
            HINT_REASON_CONFIG[reason]


          return (

            <HintReasonChip

              key={reason}

              label={config.label}

              count={count}

              color={config.color}

              active={activeFilter === reason}

              onClick={() =>
                toggleFilter(reason)
              }

            />

          )

        })}

      </div>

    </div>

  )

}
