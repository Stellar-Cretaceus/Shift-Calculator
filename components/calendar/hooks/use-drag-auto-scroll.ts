
'use client'

import { useEffect } from 'react'

import {
  isScheduleDrag,
  isEmployeeDrag,
} from '../utils/shift-drag-data'


const EDGE_SIZE = 80
const MAX_SPEED = 18


function getScrollSpeed(
  position: number,
  min: number,
  max: number,
): number {

  const edge = Math.min(
    EDGE_SIZE,
    (max - min) / 2,
  )

  if (edge <= 0) {
    return 0
  }

  if (position < min + edge) {
    return -MAX_SPEED * Math.min(
      1,
      (min + edge - position) / edge,
    )
  }

  if (position > max - edge) {
    return MAX_SPEED * Math.min(
      1,
      (position - max + edge) / edge,
    )
  }

  return 0
}


export function useDragAutoScroll(
  disabled = false,
) {

  useEffect(() => {

    if (disabled) {
      return
    }

    let animationFrame: number | null = null

    let pointerX = 0
    let pointerY = 0

    let lastDragOver = 0

    let scrollContainer:
      HTMLElement | null = null


    function stopScrolling() {

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame)
      }

      animationFrame = null
      scrollContainer = null

    }


    function scrollFrame() {

      // Stop if drag events have stopped arriving.
      if (performance.now() - lastDragOver > 500) {
        stopScrolling()
        return
      }


      // Vertical page scrolling.
      const pageSpeed = getScrollSpeed(
        pointerY,
        0,
        window.innerHeight,
      )

      if (pageSpeed !== 0) {
        window.scrollBy(0, pageSpeed)
      }


      // Horizontal calendar scrolling.
      if (scrollContainer) {

        const bounds =
          scrollContainer.getBoundingClientRect()

        const horizontalSpeed =
          getScrollSpeed(
            pointerX,
            Math.max(0, bounds.left),
            Math.min(
              window.innerWidth,
              bounds.right,
            ),
          )

        if (horizontalSpeed !== 0) {
          scrollContainer.scrollLeft +=
            horizontalSpeed
        }

      }


      animationFrame =
        requestAnimationFrame(scrollFrame)

    }


    function handleDragOver(event: DragEvent) {

      if (!event.dataTransfer) {
        return
      }

      const isSupportedDrag =
        isScheduleDrag(event.dataTransfer) ||
        isEmployeeDrag(event.dataTransfer)

      if (!isSupportedDrag) {
        return
      }

      if (
        event.target instanceof Element &&
        event.target.closest('[data-drag-scroll-ignore]')
        ) {

        stopScrolling()

        return

        }


      pointerX = event.clientX
      pointerY = event.clientY

      lastDragOver = performance.now()


      scrollContainer =
        event.target instanceof Element

          ? event.target.closest<HTMLElement>(
              '[data-calendar-scroll]',
            )

          : null


      if (animationFrame === null) {

        animationFrame =
          requestAnimationFrame(scrollFrame)

      }

    }


    window.addEventListener(
      'dragover',
      handleDragOver,
      true,
    )

    window.addEventListener(
      'dragend',
      stopScrolling,
      true,
    )

    window.addEventListener(
      'drop',
      stopScrolling,
      true,
    )

    window.addEventListener(
      'blur',
      stopScrolling,
    )


    return () => {

      stopScrolling()

      window.removeEventListener(
        'dragover',
        handleDragOver,
        true,
      )

      window.removeEventListener(
        'dragend',
        stopScrolling,
        true,
      )

      window.removeEventListener(
        'drop',
        stopScrolling,
        true,
      )

      window.removeEventListener(
        'blur',
        stopScrolling,
      )

    }

  }, [disabled])

}
