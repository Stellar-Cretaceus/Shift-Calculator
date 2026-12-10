
'use client'

import { Switch } from '@/components/ui/switch'


type ShiftOriginToggleProps = {
  enabled: boolean

  onChange: (enabled: boolean) => void
}


export function ShiftOriginToggle({

  enabled,

  onChange,

}: ShiftOriginToggleProps) {

  return (

    <div className="
      flex flex-wrap items-center gap-3
      text-xs
    ">

      <label className="
        flex items-center gap-2
        cursor-pointer select-none
      ">

        <Switch

          checked={enabled}

          onCheckedChange={onChange}

          aria-label="Show shift origins"

        />

        <span>Show shift origins</span>

      </label>


      {enabled && (

        <div className="
          flex flex-wrap items-center gap-3
          text-muted-foreground
        ">

          <span>Generated</span>

          <span className="
            underline decoration-yellow-400
            decoration-2 underline-offset-4
          ">

            Manual

          </span>

          <span className="
            underline decoration-zinc-400
            decoration-2 underline-offset-4
          ">

            Saved

          </span>

        </div>

      )}

    </div>

  )

}
