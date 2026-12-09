
import type { Shift } from '@/lib/types'
export const GENERATION_ATTEMPTS = 5


export type GenerationStage =
  | 'preparing'
  | 'filling-blocks'
  | 'repairing'
  | 'category-balance'
  | 'workload-balance'
  | 'double-shift-balance'
  | 'double-shift-spacing'
  | 'noon-double-balance'
  | 'final-rebalance'
  | 'finalizing'
  | 'comparing'
  | 'completed'


export type SchedulerProgress = {
  stage: GenerationStage

  attempt: number

  totalAttempts: number

  completedBlocks?: number

  totalBlocks?: number

  currentDate?: string

  currentUnfilledCount?: number

  bestUnfilledCount?: number
}


export type SchedulerProgressCallback = (
  progress: SchedulerProgress,
) => void


export const GENERATION_STAGE_LABELS:
  Record<GenerationStage, string> = {

    preparing:
      'Preparing scheduler context',

    'filling-blocks':
      'Assigning employees to shift blocks',

    repairing:
      'Repairing unfilled shifts',

    'category-balance':
      'Balancing shift categories',

    'workload-balance':
      'Balancing employee workloads',

    'double-shift-balance':
      'Balancing double-shift clusters',

    'double-shift-spacing':
      'Optimizing double-shift spacing',

    'noon-double-balance':
      'Reducing consecutive afternoon double shifts',

    'final-rebalance':
      'Performing final category balance',

    finalizing:
      'Preparing generation result',

    comparing:
      'Comparing generated schedules',

    completed:
      'Schedule generation completed',
  }


export type GenerationResponse = {
  shifts: Shift[]

  total: number

  open: number

  seed: number

  resolvedLockedRoles: {
    shiftId: number
    roleId: number | null
  }[]
}


export type GenerationStreamEvent =

  | {
      type: 'loading'
      message: string
    }

  | {
      type: 'progress'
      progress: SchedulerProgress
    }

  | {
      type: 'result'
      result: GenerationResponse
    }

  | {
      type: 'error'
      message: string
    }

