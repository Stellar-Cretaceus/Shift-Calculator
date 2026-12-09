
import { cn } from '@/lib/utils'

import type {
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import {
  writeShiftDragData,
} from './utils/shift-drag-data'


type ShiftBadgeProps = {
  shift: Shift
  category?: ShiftCategory
  role?: Role | null
  isOpen?: boolean
  dragDisabled?: boolean
}


export function ShiftBadge({
  shift,
  category,
  role,
  isOpen = false,
  dragDisabled = false,
}: ShiftBadgeProps) {

  const abbreviation =
    category?.abbreviation ||
    category?.name?.charAt(0) ||
    '?'

  const title =
    isOpen
      ? `${category?.name ?? 'Shift'} - Open`
      : `${role?.name || 'Role'}: ${category?.name || 'Shift'}`


  return (
    <span
      title={title}

      data-shift-id={shift.id}


      draggable={!dragDisabled}

      onDragStart={event => {

        event.stopPropagation()

        if (dragDisabled) {

          event.preventDefault()

          return
        }

        writeShiftDragData(
          event.dataTransfer,
          shift.id,
        )

      }}

      onDragEnd={event => {

        event.stopPropagation()

      }}


      className={cn(
        'px-1.5 py-0.5',
        'text-[11px] leading-tight font-black',
        'rounded text-white shadow-sm inline-block',

        !isOpen &&
          'animate-in zoom-in-90 duration-100',

        !dragDisabled && 'cursor-grab active:cursor-grabbing'
      )}

      style={{
        backgroundColor:
          category?.color ??
          (isOpen ? '#ef4444' : '#3b82f6'),
      }}
    >
      {abbreviation}
    </span>
  )
}
