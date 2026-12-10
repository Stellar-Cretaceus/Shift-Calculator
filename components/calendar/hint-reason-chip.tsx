
'use client'

import { cn } from '@/lib/utils'


type HintReasonChipProps = {
  label: string

  count: number

  color: string

  active?: boolean

  onClick: () => void
}


export function HintReasonChip({

  label,
  count,
  color,
  active = false,
  onClick,

}: HintReasonChipProps) {

  return (

    <button

      type="button"

      onClick={onClick}

      aria-pressed={active}

      className={cn(

        `
          inline-flex items-center gap-1.5
          rounded-md border
          px-2 py-1
          text-xs
          select-none
          transition-colors
          cursor-pointer
          hover:brightness-125
        `,

        active &&
          'ring-1 ring-offset-1 ring-offset-background',

      )}

      style={{

        color,

        borderColor:
          `${color}${active ? 'ff' : '50'}`,

        backgroundColor:
          `${color}${active ? '25' : '0c'}`,

        '--tw-ring-color': color,

      } as React.CSSProperties}

    >

      <span>{label}</span>


      <span

        className="
          rounded
          px-1
          font-semibold
          tabular-nums
        "

        style={{
          backgroundColor: `${color}20`,
        }}

      >

        {count}

      </span>

    </button>

  )

}
