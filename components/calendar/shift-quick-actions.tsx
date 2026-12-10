
'use client'

import { ShiftHintSlot } from './shift-hint-slot'

import { ShiftTrashBin } from './shift-trash-bin'


type ShiftQuickActionsProps = {

  disabled?: boolean

  selectedHintLabel: string | null

  isAnalysingHint?: boolean

  onSelectHintShift: (
    shiftId: number,
  ) => void

  onClearHint: () => void

  onDeleteShift: (
    shiftId: number,
  ) => void

}


export function ShiftQuickActions({

  disabled = false,

  selectedHintLabel,

  isAnalysingHint = false,

  onSelectHintShift,

  onClearHint,

  onDeleteShift,

}: ShiftQuickActionsProps) {

  return (

    <div className="
      flex flex-wrap
      items-center gap-2
    ">

      <ShiftHintSlot

        disabled={disabled}

        selectedLabel={selectedHintLabel}

        isAnalysing={isAnalysingHint}

        onSelectShift={onSelectHintShift}

        onClear={onClearHint}

      />


      <ShiftTrashBin

        disabled={disabled}

        onDeleteShift={onDeleteShift}

      />

    </div>

  )

}
