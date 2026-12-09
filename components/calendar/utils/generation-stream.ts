
import type { Shift } from '@/lib/types'

import type {
  GenerationResponse,
  GenerationStreamEvent,
} from '@/lib/scheduler/progress'


type GenerationStreamInput = {
  startDate: string

  endDate: string

  bufferedShifts: Shift[]

  onEvent: (
    event: GenerationStreamEvent,
  ) => void

  signal?: AbortSignal
}


export async function streamScheduleGeneration({
  startDate,
  endDate,
  bufferedShifts,
  onEvent,
  signal,
}: GenerationStreamInput): Promise<GenerationResponse> {

  // ============================================
  // Send generation request
  // ============================================

  const response = await fetch(
    '/api/schedule/generate',

    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        startDate,
        endDate,
        bufferedShifts,
      }),

      signal,
    },
  )


  // ============================================
  // Handle HTTP errors
  // ============================================

  if (!response.ok) {

    const errorBody =
      await response.json().catch(() => null)

    throw new Error(
      errorBody?.error ??
      `Generation request failed (${response.status})`,
    )
  }


  if (!response.body) {
    throw new Error(
      'Server returned no generation stream',
    )
  }


  // ============================================
  // Read streaming response
  // ============================================

  const reader =
    response.body.getReader()

  const decoder =
    new TextDecoder()

  let buffer = ''


  try {

    while (true) {

      const { done, value } =
        await reader.read()


      if (done) {
        buffer += decoder.decode()
      } else {
        buffer += decoder.decode(
          value,
          { stream: true },
        )
      }


      // An SSE event ends with two newlines.
      const messages =
        buffer.split('\n\n')


      // Keep incomplete messages for the next chunk.
      buffer =
        messages.pop() ?? ''


      for (const message of messages) {

        const dataLine =
          message
            .split('\n')
            .find(line =>
              line.startsWith('data:'),
            )


        if (!dataLine) {
          continue
        }


        const event =
          JSON.parse(
            dataLine.slice(5).trim(),
          ) as GenerationStreamEvent


        onEvent(event)


        if (event.type === 'error') {

          throw new Error(
            event.message,
          )
        }


        if (event.type === 'result') {

          return event.result

        }
      }


      if (done) {
        break
      }
    }


    // The connection ended without a final result.
    throw new Error(
      'Generation stream ended unexpectedly',
    )

  } finally {

    await reader.cancel().catch(() => {})

    reader.releaseLock()

  }
}
