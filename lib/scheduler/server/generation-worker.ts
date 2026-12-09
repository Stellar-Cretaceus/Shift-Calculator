
import {
  parentPort,
  workerData,
} from 'node:worker_threads'

import {
  generateBestSchedule,
} from '../generateBestSchedule'

import type {
  GenerateScheduleInput,
} from '../generateSchedule'


const port = parentPort

if (!port) {
  throw new Error(
    'Scheduler worker must run inside a worker thread',
  )
}


try {

  const input =
    workerData as GenerateScheduleInput


  const result =
    generateBestSchedule({

      ...input,

      onProgress: progress => {

        port.postMessage({
          type: 'progress',
          progress,
        })

      },

    })


  // Preserve the existing frontend response format.
  port.postMessage({

    type: 'result',

    result: {
      shifts: result.shifts,

      total: result.totalGenerated,

      open: result.unfilledCount,

      resolvedLockedRoles:
        result.resolvedLockedRoles,

      seed: result.seed,
    },

  })

} catch (error) {

  console.error(
    '[scheduler-worker]',
    error,
  )

  port.postMessage({

    type: 'error',

    message:
      'Schedule generation failed.',

  })
}
