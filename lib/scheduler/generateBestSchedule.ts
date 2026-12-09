
import {
  generateSchedule,
  type GenerateScheduleInput,
  type GenerateScheduleResult,
} from './generateSchedule'

import {
  GENERATION_ATTEMPTS,
} from './progress'


/**
 * Generate multiple schedules using different seeds.
 *
 * Keep the result with the fewest Open slots.
 *
 * If results are tied, retain the first result.
 */
export function generateBestSchedule(
  input: GenerateScheduleInput,
): GenerateScheduleResult {

  const baseSeed =
    input.seed ?? Date.now()


  let bestResult:
    GenerateScheduleResult | null =
      null

  let completedAttempts = 0


  for (
    let attempt = 0;
    attempt < GENERATION_ATTEMPTS;
    attempt++
  ) {

    const attemptNumber =
      attempt + 1

    const attemptSeed =
      baseSeed + attempt


    // ==========================================
    // Run generation attempt
    // ==========================================

    const result =
      generateSchedule({

        ...input,

        seed: attemptSeed,

        attempt: attemptNumber,

        totalAttempts: GENERATION_ATTEMPTS,

        onProgress: progress => {

          input.onProgress?.({

            ...progress,

            bestUnfilledCount:
              bestResult?.unfilledCount,

          })
        },
      })


    completedAttempts = attemptNumber


    // ==========================================
    // Select the better result
    // ==========================================

    if (
      bestResult === null ||
      result.unfilledCount <
        bestResult.unfilledCount
    ) {
      bestResult = result
    }


    // ==========================================
    // Report comparison result
    // ==========================================

    input.onProgress?.({

      stage: 'comparing',

      attempt: attemptNumber,

      totalAttempts:
        GENERATION_ATTEMPTS,

      currentUnfilledCount:
        result.unfilledCount,

      bestUnfilledCount:
        bestResult.unfilledCount,

    })


    console.log(
      `[scheduler] attempt ${attemptNumber}/${GENERATION_ATTEMPTS}` +
      ` seed=${attemptSeed}` +
      ` open=${result.unfilledCount}` +
      ` generated=${result.totalGenerated}`,
    )


    // Stop early when a schedule has no Open slots.
    if (bestResult.unfilledCount === 0) {
      break
    }
  }


  if (!bestResult) {
    throw new Error(
      'Scheduler failed to produce any generation result.',
    )
  }


  // ==========================================
  // Generation completed
  // ==========================================

  input.onProgress?.({

    stage: 'completed',

    attempt: completedAttempts,

    totalAttempts:
      GENERATION_ATTEMPTS,

    currentUnfilledCount:
      bestResult.unfilledCount,

    bestUnfilledCount:
      bestResult.unfilledCount,

  })


  console.log(
    '[scheduler] selected best result',
    {
      seed: bestResult.seed,

      generated:
        bestResult.totalGenerated,

      unfilled:
        bestResult.unfilledCount,
    },
  )


  return bestResult
}
