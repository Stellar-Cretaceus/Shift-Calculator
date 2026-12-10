
'use client'

import { useState } from 'react'

import { GripVertical } from 'lucide-react'

import type {
  ShiftCategory,
  Location,
  Role,
} from '@/lib/types'

import { cn } from '@/lib/utils'

import {
  writeCategoryDragData,
} from './utils/shift-drag-data'

import {
  ShiftQuickActions,
} from './shift-quick-actions'




type ShiftPaletteProps = {

  categories: ShiftCategory[]

  locations: Location[]

  roles: Role[]

  disabled?: boolean

  onDeleteShift: (
    shiftId: number,
  ) => void


  selectedHintLabel: string | null

  onSelectHintShift: (
    shiftId: number,
  ) => void

  onClearHint: () => void

  isAnalysingHint?: boolean
}


export function ShiftPalette({

  categories,

  locations,

  roles,

  disabled = false,

  onDeleteShift,

  selectedHintLabel,

  onSelectHintShift,

  onClearHint,

  isAnalysingHint = false,
}: ShiftPaletteProps) {


  // ============================================
  // Default assignment settings
  // ============================================

  const [selectedLocationId, setSelectedLocationId] =
    useState<string>(
      String(locations[0]?.id ?? ''),
    )

  const [selectedRoleId, setSelectedRoleId] =
    useState('')


  const locationId =
    locations.find(
      location =>
        String(location.id) === selectedLocationId,
    )?.id ??
    locations[0]?.id


  const roleId =
    roles.find(
      role =>
        String(role.id) === selectedRoleId,
    )?.id ?? null


  const canDrag =
    !disabled &&
    locationId !== undefined


  const selectClassName = `
    h-8 rounded-md
    border border-input
    bg-background
    px-2 text-xs
    disabled:opacity-50
  `


  // ============================================
  // Presentation
  // ============================================

  return (

    <div className="
      rounded-lg
      border
      bg-card
      p-3
      space-y-3
    ">


      {/* Palette header */}
      <div className="
        flex flex-wrap
        items-center
        justify-between
        gap-3
      ">

        <div>

          <div className="text-sm font-semibold">
            Shift palette
          </div>

          <div className="
            text-[11px]
            text-muted-foreground
          ">
            Drag a category into a calendar cell
          </div>

        </div>


        {/* Default assignment settings */}
        <div className="
          flex flex-wrap
          items-center
          gap-2
        ">

          <label className="
            flex items-center gap-1.5
            text-xs text-muted-foreground
          ">

            Location

            <select

              value={String(locationId ?? '')}

              onChange={event =>
                setSelectedLocationId(
                  event.target.value,
                )
              }

              disabled={disabled}

              className={selectClassName}

            >

              {locations.map(location => (

                <option
                  key={location.id}
                  value={String(location.id)}
                >
                  {location.name}
                </option>

              ))}

            </select>

          </label>


          <label className="
            flex items-center gap-1.5
            text-xs text-muted-foreground
          ">

            Role

            <select

              value={selectedRoleId}

              onChange={event =>
                setSelectedRoleId(
                  event.target.value,
                )
              }

              disabled={disabled}

              className={selectClassName}

            >

              <option value="">
                Unspecified
              </option>

              {roles.map(role => (

                <option
                  key={role.id}
                  value={String(role.id)}
                >
                  {role.name}
                </option>

              ))}

            </select>

          </label>

        </div>

      </div>


      {/* Draggable category cards */}
      <div className="flex flex-wrap items-center justify-between gap-3">

         <div className="flex flex-wrap gap-2">

          {categories.map(category => (

            <div

              key={category.id}

              draggable={canDrag}

              title={category.name}

              onDragStart={event => {

                if (
                  !canDrag ||
                  locationId === undefined
                ) {

                  event.preventDefault()

                  return
                }


                const isNonWorking =
                  category.type === 'off' ||
                  category.type === 'vacation'


                writeCategoryDragData(

                  event.dataTransfer,

                  {
                    categoryId: category.id,

                    locationId,

                    roleId:
                      isNonWorking
                        ? null
                        : roleId,
                  },

                )

              }}

              className={cn(

                `
                  flex items-center gap-1.5
                  rounded-md border
                  px-2 py-1.5
                  text-xs
                  select-none
                  transition-opacity
                `,

                canDrag
                  ? 'cursor-grab active:cursor-grabbing'
                  : 'cursor-not-allowed opacity-50',

              )}

              style={{

                backgroundColor:
                  `${category.color}15`,

                borderColor:
                  `${category.color}50`,

              }}

            >

              <GripVertical className="
                size-3.5
                text-muted-foreground
              " />


              <span

                className="font-bold"

                style={{
                  color: category.color,
                }}

              >

                {category.abbreviation ||
                  category.name}

              </span>


              <span>

                {category.name}

              </span>

            </div>

          ))}

          </div>

          
          <div className="flex flex-wrap items-center gap-2">
            <ShiftQuickActions
              disabled={disabled}
              selectedHintLabel={selectedHintLabel}
              isAnalysingHint={isAnalysingHint}
              onSelectHintShift={onSelectHintShift}
              onClearHint={onClearHint}
              onDeleteShift={onDeleteShift}
            />
          </div>


      </div>


      {locations.length === 0 && (

        <div className="
          text-xs text-destructive
        ">

          Create a location before adding shifts.

        </div>

      )}

    </div>

  )
}
