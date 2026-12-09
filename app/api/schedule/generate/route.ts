
import { Worker } from 'node:worker_threads'

import path from 'node:path'

import {
  getUserId,
} from '@/lib/session'

import {
  prepareSchedulerData,
} from '@/lib/scheduler/server/prepareSchedulerData'

import type {
  GenerateScheduleInput,
} from '@/lib/scheduler/generateSchedule'

import type {
  GenerationStreamEvent,
} from '@/lib/scheduler/progress'

import type { Shift } from '@/lib/types'


// Worker Threads require the Node.js runtime.
export const runtime = 'nodejs'

export const dynamic = 'force-dynamic'


function isValidDate(value: unknown): value is string {

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date =
    new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}


function isValidShift(
  value: unknown,
): value is Shift {

  if (
    !value ||
    typeof value !== 'object'
  ) {
    return false
  }

  const shift = value as Shift

  return (
    Number.isSafeInteger(shift.id) &&
    Number.isSafeInteger(shift.locationId) &&
    Number.isSafeInteger(shift.categoryId) &&

    (
      shift.roleId === null ||
      Number.isSafeInteger(shift.roleId)
    ) &&

    (
      shift.employeeId === null ||
      Number.isSafeInteger(shift.employeeId)
    ) &&

    isValidDate(shift.date)
  )
}


export async function POST(
  request: Request,
) {

  // ============================================
  // Authentication
  // ============================================

  try {

    await getUserId()

  } catch {

    return Response.json(
      { error: 'Unauthorized' },
      { status: 401 },
    )
  }


  // ============================================
  // Read request body
  // ============================================

  let body

  try {

    body = await request.json()

  } catch {

    return Response.json(
      { error: 'Invalid request body' },
      { status: 400 },
    )
  }


  const {
    startDate,
    endDate,
    bufferedShifts,
  } = body ?? {}


  if (
    !isValidDate(startDate) ||
    !isValidDate(endDate) ||
    startDate > endDate ||
    !Array.isArray(bufferedShifts) ||
    !bufferedShifts.every(isValidShift)
  ) {

    return Response.json(
      { error: 'Invalid scheduler input' },
      { status: 400 },
    )
  }


  // Only accept shifts within the visible range.
  const hasInvalidShift =
    bufferedShifts.some(shift =>
      shift.date < startDate ||
      shift.date > endDate,
    )

  if (hasInvalidShift) {

    return Response.json(
      { error: 'Shift outside requested range' },
      { status: 400 },
    )
  }


  // Limit the requested range.
  const rangeDays = (
    Date.parse(endDate) -
    Date.parse(startDate)
  ) / 86400000 + 1

  if (rangeDays > 31) {

    return Response.json(
      { error: 'Maximum generation range is 31 days' },
      { status: 400 },
    )
  }


  // ============================================
  // Stream lifecycle
  // ============================================

  const encoder = new TextEncoder()

  let worker: Worker | null = null

  let closed = false

  let finish: (() => void) | undefined


  const stream = new ReadableStream({

    start(controller) {

      function send(
        event: GenerationStreamEvent,
      ) {

        if (closed) {
          return
        }

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify(event)}\n\n`,
          ),
        )
      }


      function closeStream() {

        if (closed) {
          return
        }

        closed = true

        request.signal.removeEventListener(
          'abort',
          closeStream,
        )

        if (worker) {
          void worker.terminate()
          worker = null
        }

        controller.close()
      }


      finish = closeStream

      request.signal.addEventListener(
        'abort',
        closeStream,
        { once: true },
      )

      if (request.signal.aborted) {
        closeStream()
        return
      }


      // ========================================
      // Prepare data and start worker
      // ========================================

      async function run() {

        try {

          send({
            type: 'loading',

            message:
              'Loading employee data and scheduler rules...',
          })


          const data =
            await prepareSchedulerData(
              startDate,
              endDate,
              bufferedShifts,
            )


          if (closed) {
            return
          }


          const schedulerInput:
            GenerateScheduleInput = {

              startDate,

              endDate,

              employees:
                data.schedulerEmployees,

              titles:
                data.schedulerTitles,

              templates:
                data.templates,

              categories:
                data.schedulerCategories,

              existingShifts:
                data.workingShifts,

              lockedShifts:
                data.lockedShifts,

              holidayDates:
                data.holidayDates,

              pairRoles:
                data.pairRoles,

            }


          const workerPath =
            path.join(
              process.cwd(),

              'generated',

              'scheduler-worker.cjs',
            )


          worker = new Worker(
            workerPath,
            {
              workerData:
                schedulerInput,
            },
          )


          // ====================================
          // Forward worker messages
          // ====================================

          worker.on(
            'message',

            (event: GenerationStreamEvent) => {

              if (closed) {
                return
              }

              send(event)


              if (
                event.type === 'result' ||
                event.type === 'error'
              ) {
                closeStream()
              }
            },
          )


          // ====================================
          // Worker failure
          // ====================================

          worker.on(
            'error',

            error => {

              console.error(
                '[generation-worker]',
                error,
              )

              send({
                type: 'error',

                message:
                  'The scheduler worker encountered an error.',
              })

              closeStream()
            },
          )


          worker.on(
            'exit',

            code => {

              if (!closed) {

                send({
                  type: 'error',

                  message:
                    'The scheduler stopped before returning a result.',
                })

                closeStream()
              }
            },
          )

        } catch (error) {

          console.error(
            '[generation-stream]',
            error,
          )

          send({
            type: 'error',

            message:
              'Unable to prepare or generate the schedule.',
          })

          closeStream()
        }
      }


      void run()
    },


    // Browser disconnected or cancelled the stream.
    cancel() {

      if (!closed) {

        closed = true

        if (finish) {
          request.signal.removeEventListener(
            'abort',
            finish,
          )
        }

        if (worker) {
          void worker.terminate()
          worker = null
        }
      }
    },

  })


  // ============================================
  // Return Server-Sent Events response
  // ============================================

  return new Response(stream, {

    headers: {

      'Content-Type':
        'text/event-stream; charset=utf-8',

      'Cache-Control':
        'no-cache, no-transform',

      'X-Accel-Buffering':
        'no',

    },

  })
}
