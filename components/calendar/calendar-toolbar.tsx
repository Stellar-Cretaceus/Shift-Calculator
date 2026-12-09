
'use client'

import {
  Sparkles,
  Trash2,
  Save,
  RotateCcw,
  Loader2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'


type CalendarToolbarProps = {
  selectedMonth: number
  selectedYear: number

  isDirty: boolean
  isPending: boolean
  isValidating: boolean

  violationCount: number
  shiftCount: number
  hasTemplates: boolean
  canSave: boolean
  isGenerating: boolean

  onMonthChange: (month: number) => void
  onYearChange: (year: number) => void

  onReset: () => void
  onSave: () => void
  onClear: () => void
  onGenerate: () => void
  onExport: () => void
}


const nativeSelectClass =
  'h-9 rounded-md border border-input ' +
  'bg-background px-3 text-sm ' +
  'focus-visible:outline-none ' +
  'focus-visible:ring-1 focus-visible:ring-ring'


export function CalendarToolbar({
  selectedMonth,
  selectedYear,

  isDirty,
  isPending,
  isValidating,

  violationCount,
  shiftCount,
  hasTemplates,
  canSave,
  isGenerating, 

  onMonthChange,
  onYearChange,

  onReset,
  onSave,
  onClear,
  onGenerate,
  onExport,
}: CalendarToolbarProps) {

  return (
    <div className="
      flex flex-wrap items-end justify-between
      gap-3 bg-muted/30 p-4 rounded-xl border
      max-w-6xl mx-auto w-full
    ">

      {/* Date selection */}
      <div className="flex flex-wrap items-end gap-3">

        {/* Month selector */}
        <div className="flex flex-col gap-1">

          <span className="text-xs font-semibold text-muted-foreground">
            Select Month
          </span>

          <select
            className={cn(
              nativeSelectClass,
              'w-40',
            )}

            value={selectedMonth}

            onChange={event =>
              onMonthChange(
                Number(event.target.value),
              )
            }

            disabled={isPending}
          >
            {Array.from({ length: 12 }).map(
              (_, index) => (
                <option
                  key={index}
                  value={index}
                >
                  {new Date(2026, index, 1)
                    .toLocaleString('default', {
                      month: 'long',
                    })}
                </option>
              ),
            )}
          </select>

        </div>


        {/* Year selector */}
        <div className="flex flex-col gap-1">

          <span className="text-xs font-semibold text-muted-foreground">
            Select Year
          </span>

          <select
            className={cn(
              nativeSelectClass,
              'w-28',
            )}

            value={selectedYear}

            onChange={event =>
              onYearChange(
                Number(event.target.value),
              )
            }

            disabled={isPending}
          >
            {[2025, 2026, 2027, 2028].map(year => (
              <option
                key={year}
                value={year}
              >
                {year}
              </option>
            ))}
          </select>

        </div>

      </div>


      {/* Schedule actions */}
      <div className="flex flex-wrap items-center gap-2">

        {isDirty && (
          <>

            {/* Reset buffer */}
            <Button
              variant="outline"
              size="sm"

              onClick={onReset}

              className="
                border-amber-500/50
                text-amber-500
                hover:bg-amber-500/10
              "
            >
              <RotateCcw className="size-4 mr-1.5" />
              Reset Buffer
            </Button>


            {/* Save changes */}
            <Button
              size="sm"

              onClick={onSave}

              disabled={
                isPending || !canSave
                }

              className="
                bg-emerald-600
                hover:bg-emerald-700
                text-white shadow
              "
            >
              <Save className="size-4 mr-1.5" />
              Save Changes
            </Button>

          </>
        )}


        {/* Clear schedule */}
        {shiftCount > 0 && (
          <Button
            variant="outline"
            size="sm"

            onClick={onClear}

            disabled={isPending}
          >
            <Trash2 className="size-4 mr-1.5" />
            Clear Dates
          </Button>
        )}


        {/* Auto-generate */}
        <Button
          size="sm"

          onClick={onGenerate}

          disabled={
            isPending ||
            !hasTemplates
          }
        >

          {isGenerating ? (

            <>
              <Loader2 className="size-4 mr-1.5 animate-spin" />
              Generating...
            </>

          ) : (

            <>
              <Sparkles className="size-4 mr-1.5" />
              Auto-generate
            </>

          )}

        </Button>


        {/* Excel export */}
        <Button
          variant="outline"
          size="sm"

          onClick={onExport}

          className="
            h-9
            border-emerald-600/30
            hover:bg-emerald-600/10
            text-emerald-500
          "
        >
          Download Excel (.xlsx)
        </Button>

      </div>

    </div>
  )
}
