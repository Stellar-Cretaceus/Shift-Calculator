
import { cn } from '@/lib/utils'

import type {
  Shift,
  ShiftCategory,
  Role,
} from '@/lib/types'

import {
  writeShiftDragData,
} from './utils/shift-drag-data'

import {
  setShiftDragPreview,
} from './utils/shift-drag-preview'


type ShiftBadgeProps = {
  shift: Shift
  category?: ShiftCategory
  role?: Role | null
  isOpen?: boolean
  dragDisabled?: boolean
  isHintSelected?: boolean
  isHintConflict?: boolean
  showShiftOrigins?: boolean
}


export function ShiftBadge({
  shift,
  category,
  role,
  isOpen = false,
  dragDisabled = false,
  isHintSelected = false,
  isHintConflict = false,
  showShiftOrigins = false,
}: ShiftBadgeProps) {

  const abbreviation =
    category?.abbreviation ||
    category?.name?.charAt(0) ||
    '?'
    
  const origin = shift.origin ?? 'saved'

  const baseTitle = role?.name
  ? `${role.name}: ${category?.name ?? 'Shift'}`
  : category?.name ?? 'Shift'

  const originLabel = {

    generated: 'Generated',

    manual: 'Manual',

    saved: 'Saved',

  }[origin]


  const title = `${baseTitle} · ${originLabel}`


  return (
    <span
      title={title}

      data-shift-id={shift.id}

      data-hint-conflict={
        isHintConflict ? 'true' : undefined
      }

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

        setShiftDragPreview(
          event.dataTransfer,
          {
            categoryName: category?.name ?? 'Shift',
            categoryColor: category?.color ??
              (isOpen ? '#ef4444' : '#3b82f6'),
            roleName: role?.name,
            date: shift.date,
            isOpen,
          },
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

        !dragDisabled && 'cursor-grab active:cursor-grabbing',

        isHintSelected &&
          'ring-2 ring-amber-400 ring-offset-1 ring-offset-background',

        isHintConflict &&
          !isHintSelected &&
          'ring-2 ring-red-500 ring-offset-1 ring-offset-background hint-conflict-pulse',

        'relative',

        showShiftOrigins &&
          origin !== 'generated' &&
          `
            after:absolute
            after:left-0
            after:right-0
            after:-bottom-1
            after:h-[2px]
            after:rounded-full
            after:content-['']
            after:pointer-events-none
          `,

        showShiftOrigins &&
          origin === 'manual' &&
          'after:bg-yellow-400',

        showShiftOrigins &&
          origin === 'saved' &&
          'after:bg-zinc-400',

        showShiftOrigins && 'mb-1.5',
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
