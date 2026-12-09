
'use client'

import { useState } from 'react'

import {
  Trash2,
  Plus,
  X,
  Gift,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import { cn } from '@/lib/utils'
import { toast } from 'sonner'

import type {
  Employee,
  Shift,
  ShiftCategory,
  Role,
  Location,
} from '@/lib/types'

import {
  ShiftCategoryDialog,
  type CreateCategoryInput,
} from './shift-category-dialog'


export type ModalEmployeeId =
  number | 'open' | null


type ShiftEditDialogProps = {

  date: string

  employeeId: ModalEmployeeId

  employees: Employee[]

  shifts: Shift[]

  categories: ShiftCategory[]

  roles: Role[]

  locations: Location[]

  holidays: {
    id: number
    date: string
    name: string
  }[]

  isPending: boolean


  onClose: () => void

  onAssignShift: (
    shiftId: number,
    employeeValue: string,
  ) => void

  onRemoveShift: (
    shiftId: number,
  ) => void

  onAddShift: (
    shift: Omit<Shift, 'id'>,
  ) => void

  onCreateCategory: (
    input: CreateCategoryInput,
  ) => Promise<void>
}


const nativeSelectClass =
  'h-9 rounded-md border border-input bg-background ' +
  'px-3 text-sm focus-visible:outline-none ' +
  'focus-visible:ring-1 focus-visible:ring-ring w-full'


export function ShiftEditDialog({

  date: activeModalDate,

  employeeId: activeModalEmployeeId,

  employees,
  shifts,
  categories,
  roles,
  locations,
  holidays,

  isPending,

  onClose,
  onAssignShift,
  onRemoveShift,
  onAddShift,
  onCreateCategory,

}: ShiftEditDialogProps) {


  // ============================================
  // Local form states
  // ============================================

  const [popupEmpId, setPopupEmpId] =
    useState(
      typeof activeModalEmployeeId === 'number'
        ? String(activeModalEmployeeId)
        : '',
    )

  const [popupRoleId, setPopupRoleId] =
    useState('')

  const [popupCatId, setPopupCatId] =
    useState('')

  const [popupLocId, setPopupLocId] =
    useState('')


  // ============================================
  // Lookup helpers
  // ============================================

  const roleById = (id: number | null) =>
    id == null
      ? null
      : roles.find(role => role.id === id)

  const empById = (id: number | null) =>
    id == null
      ? null
      : employees.find(employee => employee.id === id)

  const locById = (id: number) =>
    locations.find(location => location.id === id)

  const catById = (id: number) =>
    categories.find(category => category.id === id)


  // Employees already arrive in spreadsheet order.
  const sortedEmployees = employees


  // ============================================
  // Modal-specific derived data
  // ============================================

  const matchedModalHoliday =
    holidays.find(
      holiday =>
        holiday.date === activeModalDate,
    )


  const activeModalShifts = shifts.filter(shift => {

    if (shift.date !== activeModalDate) {
      return false
    }

    if (activeModalEmployeeId === 'open') {
      return shift.employeeId === null
    }

    if (
      typeof activeModalEmployeeId === 'number'
    ) {
      return (
        shift.employeeId === activeModalEmployeeId
      )
    }

    return true
  })


  // ============================================
  // Existing assignment callbacks
  // ============================================

  const closeModal = onClose

  const updateShiftAssignmentLocal =
    onAssignShift

  const removeShiftLocal =
    onRemoveShift


  // ============================================
  // Add custom shift
  // ============================================

  function insertCustomShiftLocal() {

    if (!popupCatId) {
      toast.error(
        'Please select a Shift Category first',
      )

      return
    }


    const selectedCat =
      catById(Number(popupCatId))

    if (!selectedCat) {
      return
    }


    const shiftType =
      selectedCat.type


    if (
      shiftType === 'vacation' &&
      !popupEmpId
    ) {
      toast.error(
        'Vacation leaves must be assigned to a specific staff member',
      )

      return
    }


    if (
      shiftType === 'regular' &&
      !popupLocId
    ) {
      toast.error(
        'Please select a Location for regular shifts',
      )

      return
    }


    const locationId =
      popupLocId
        ? Number(popupLocId)
        : locations[0]?.id


    if (locationId == null) {
      toast.error(
        'Please configure a location first',
      )

      return
    }


    onAddShift({
      date: activeModalDate,

      roleId:
        popupRoleId
          ? Number(popupRoleId)
          : null,

      categoryId:
        Number(popupCatId),

      locationId,

      employeeId:
        popupEmpId
          ? Number(popupEmpId)
          : null,
    })


    toast.success(
      `Custom ${shiftType} shift added to buffer`,
    )


    setPopupEmpId(
      typeof activeModalEmployeeId === 'number'
        ? String(activeModalEmployeeId)
        : '',
    )

    setPopupRoleId('')
    setPopupCatId('')
    setPopupLocId('')
  }


  return(
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-100">
          <Card className="w-full max-w-2xl shadow-xl border overflow-hidden max-h-[90vh] flex flex-col bg-card animate-in zoom-in-95 duration-150">
            <div className="p-4 border-b flex items-center justify-between bg-muted/40">
              <div>
                <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                  Manage Workspace Rules
                </h3>
                <div className="mt-0.5 flex flex-col gap-1">
                  <p className="text-xs text-muted-foreground font-medium">
                    Target Date Focus:{' '}
                    {new Date(
                      `${activeModalDate}T00:00:00`,
                    ).toLocaleDateString(
                      'default',
                      {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      },
                    )}
                  </p>

                  {typeof activeModalEmployeeId ===
                    'number' && (
                    <p className="text-xs text-primary font-semibold">
                      Staff:{' '}
                      {
                        empById(
                          activeModalEmployeeId,
                        )?.name
                      }
                    </p>
                  )}

                  {activeModalEmployeeId ===
                    'open' && (
                    <p className="text-xs text-destructive font-semibold">
                      Showing unassigned shifts only
                    </p>
                  )}
                </div>
                {matchedModalHoliday && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-xs font-bold text-red-500 animate-in fade-in duration-200">
                    <Gift className="size-3.5" /> {matchedModalHoliday.name}
                  </div>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={closeModal} className="rounded-full size-8">
                <X className="size-4" />
              </Button>
            </div>

            <div className="p-4 overflow-y-auto flex flex-col gap-5 flex-1">
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Scheduled Workspace Slots</h4>
                {activeModalShifts.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8 border border-dashed rounded-lg bg-muted/10">
                    No active shift constraints generated on this matrix coordinate yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                    {activeModalShifts.map(
                      (shift) => {
                        const role = roleById(shift.roleId)
                        const category = catById(shift.categoryId)
                        const isVacationSlot = category?.type === 'vacation'
                        const options = employees
                          .filter((e) => 
                            isVacationSlot || 
                            shift.roleId === null || 
                            e.roleIds.includes(shift.roleId) || 
                            e.id === shift.employeeId
                          )
                          .sort((a, b) => a.id - b.id)

                        return (
                          <div key={shift.id} className="p-3 rounded-lg border bg-muted/20 flex flex-wrap items-center justify-between gap-3 text-sm" style={{ borderLeft: `4px solid ${role?.color ?? '#4b5563'}` }}>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-foreground">{role?.name ?? 'Any Position (Floating)'}</span>
                              <span className="text-xs text-muted-foreground font-medium">
                                {category?.name ?? 'Shift'} ({category?.startTime} - {category?.endTime}) · {locById(shift.locationId)?.name}
                              </span>
                            </div>
                            <select
                              className={cn(nativeSelectClass, "h-8 text-xs bg-background min-w-[160px] w-auto")}
                              value={shift.employeeId === null ? 'open' : String(shift.employeeId)}
                              onChange={(e) => updateShiftAssignmentLocal(shift.id, e.target.value)}
                            >
                              <option value="open">Unassigned / Open Slot</option>
                              {options.map((e) => (
                                <option key={e.id} value={String(e.id)}>{e.name}</option>
                              ))}
                            </select>

                            {/* NEW: Inline Layout Deletion Trigger Button */}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeShiftLocal(shift.id)}
                              className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-md shrink-0 transition"
                              title="Remove this shift slot"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        )
                      })}
                  </div>
                )}
              </div>

              <div className="border-t pt-4 flex flex-col gap-3">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <Plus className="size-3.5" /> Inject Custom Shift Override
                </h4>
                
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center mb-0.5">
                      <label className="text-[11px] font-semibold text-muted-foreground">Shift Block (Category)</label>
                      <ShiftCategoryDialog
                            isPending={isPending}
                            onCreateCategory={onCreateCategory}
                        />
                    </div>

                    <select 
                      className={nativeSelectClass} 
                      value={popupCatId} 
                      onChange={(e) => {
                        setPopupCatId(e.target.value)
                        const cat = categories.find(c => c.id === Number(e.target.value))
                        if (cat?.type === 'vacation') {
                          setPopupRoleId('')
                          setPopupLocId('')
                        }
                      }}
                    >
                      <option value="">Select Block...</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.type === 'vacation' ? '(Vacation / Leave)' : `(${c.startTime}-${c.endTime})`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {catById(Number(popupCatId))?.type !== 'vacation' ? (
                    <div className="grid grid-cols-2 gap-3 animate-in fade-in duration-200">
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-muted-foreground">Shift Position (Role)</label>
                        <select className={nativeSelectClass} value={popupRoleId} onChange={(e) => setPopupRoleId(e.target.value)}>
                          <option value="">Leave Unassigned (Any Role / Floating)</option>
                          {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-muted-foreground">Location Scope</label>
                        <select className={nativeSelectClass} value={popupLocId} onChange={(e) => setPopupLocId(e.target.value)}>
                          <option value="">
                            {catById(Number(popupCatId))?.type === 'special' ? 'Leave Unassigned (Optional)' : 'Select Location...'}
                          </option>
                          {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">
                      Assign Employee {catById(Number(popupCatId))?.type === 'vacation' ? '(Required)' : '(Optional)'}
                    </label>
                    <select className={nativeSelectClass} value={popupEmpId} onChange={(e) => setPopupEmpId(e.target.value)}>
                      <option value="">{catById(Number(popupCatId))?.type === 'vacation' ? 'Select Employee...' : 'Leave Unassigned / Open Slot'}</option>
                      {sortedEmployees.map(e => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button type="button" onClick={insertCustomShiftLocal} size="sm" className="mt-2 self-start bg-primary text-primary-foreground">
                  <Plus className="size-4 mr-1.5" /> Append Custom Override
                </Button>
              </div>
            </div>

            <div className="p-3 border-t bg-muted/30 flex justify-end">
              <Button type="button" onClick={closeModal} variant="secondary" size="sm">Close Focus Window</Button>
            </div>
          </Card>
        </div>
  )
}
