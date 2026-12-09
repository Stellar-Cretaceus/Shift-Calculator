
import { BarChart3 } from 'lucide-react'

import { Card } from '@/components/ui/card'

import { cn } from '@/lib/utils'

import type {
  Employee,
  Shift,
  ShiftCategory,
} from '@/lib/types'

import {
  calculateEmployeeStatistics,
} from './utils/schedule-statistics'


type ScheduleStatisticsProps = {
  employees: Employee[]

  shifts: Shift[]

  categories: ShiftCategory[]

  dates: string[]

  businessOperationalDays: number
}


export function ScheduleStatistics({
  employees,
  shifts,
  categories,
  dates,
  businessOperationalDays,
}: ScheduleStatisticsProps) {

  return (
    <Card className="border rounded-xl overflow-hidden shadow-sm bg-card mt-2">

      {/* Title */}
      <div className="p-4 border-b bg-muted/20 flex items-center gap-2 text-foreground font-bold">

        <BarChart3 className="size-4 text-primary" />

        <span>
          Monthly Duty Allocation Audit
          (สรุปเวรประจำเดือน)
        </span>

      </div>


      <div className="w-full overflow-x-auto">

        <table className="w-full border-collapse text-left text-xs">

          {/* Column headers */}
          <thead>
            <tr className="bg-muted/40 border-b divide-x text-muted-foreground font-bold">

              <th className="p-3 sticky left-0 bg-background z-10 min-w-[150px]">
                Staff Profile
              </th>

              {categories.map(category => (
                <th
                  key={category.id}
                  className="p-2.5 text-center min-w-[70px] font-semibold"
                >
                  {category.name}
                </th>
              ))}

              <th className="p-2.5 text-center bg-slate-500/5 text-slate-500 font-extrabold min-w-[75px]">
                Natural OFF
              </th>

              <th className="p-2.5 text-center bg-amber-500/5 text-amber-500 font-extrabold min-w-[70px]">
                Total OFF Days
              </th>

              <th className="p-2.5 text-center bg-primary/5 text-primary font-extrabold min-w-[85px]">
                Total Working Days
              </th>

              <th className="p-2.5 text-center bg-red-500/5 text-red-500 font-extrabold min-w-[65px]">
                OT Shifts
              </th>

            </tr>
          </thead>


          {/* Employee statistics */}
          <tbody className="divide-y font-medium text-foreground/90">

            {employees.map(employee => {

              const statistics =
                calculateEmployeeStatistics({
                  employeeId: employee.id,
                  dates,
                  shifts,
                  categories,
                  businessOperationalDays,
                })


              return (
                <tr
                  key={employee.id}
                  className="hover:bg-muted/10 transition divide-x"
                >

                  {/* Employee name */}
                  <td className="p-2.5 font-bold bg-card sticky left-0 z-10">

                    <span className="text-foreground">
                      {employee.name}
                    </span>

                  </td>


                  {/* Dynamic category counters */}
                  {categories.map(category => {

                    const count =
                      statistics.categoryCounters[
                        category.id
                      ]

                    const isRest =
                      category.type === 'vacation' ||
                      category.type === 'off'

                    return (
                      <td
                        key={category.id}
                        className="p-2 text-center font-semibold"
                      >

                        {count > 0 ? (
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded text-[11px]',

                              isRest
                                ? 'bg-amber-500/10 text-amber-500 font-bold'
                                : 'bg-muted/60 text-foreground',
                            )}
                          >
                            {count}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/20">
                            -
                          </span>
                        )}

                      </td>
                    )
                  })}


                  {/* Natural OFF */}
                  <td className="p-2 text-center bg-slate-500/[0.015] font-bold text-slate-500 text-sm">
                    {statistics.naturalOffDays}
                  </td>


                  {/* Total OFF */}
                  <td className="p-2 text-center bg-amber-500/[0.015] font-bold text-amber-500 text-sm">
                    {statistics.totalOffDays}
                  </td>


                  {/* Working shifts */}
                  <td className="p-2 text-center bg-primary/[0.015] font-bold text-primary text-sm">
                    {statistics.totalWorkingDays}
                  </td>


                  {/* Overtime */}
                  <td className="p-2 text-center bg-red-500/[0.015] font-bold text-red-500 text-sm">
                    {statistics.otShifts}
                  </td>

                </tr>
              )
            })}

          </tbody>

        </table>

      </div>

    </Card>
  )
}
