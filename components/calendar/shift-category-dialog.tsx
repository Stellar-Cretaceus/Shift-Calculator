
'use client'

import { useState } from 'react'

import {
  Plus,
  HelpCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'

import { cn } from '@/lib/utils'
import { toast } from 'sonner'


export type CreateCategoryInput = {
  name: string
  startTime: string
  endTime: string
  type: 'regular' | 'special' | 'vacation'
  abbreviation: string
  timeOfDay: 'morning' | 'noon' | 'night' | 'none'
  color: string
}


type ShiftCategoryDialogProps = {
  isPending: boolean

  onCreateCategory: (
    input: CreateCategoryInput,
  ) => Promise<void>
}


const nativeSelectClass =
  'h-9 rounded-md border border-input bg-background ' +
  'px-3 text-sm focus-visible:outline-none ' +
  'focus-visible:ring-1 focus-visible:ring-ring w-full'


const SHIFT_COLORS = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#dc2626',
  '#0891b2',
  '#7c3aed',
  '#db2777',
  '#4b5563',
] as const


export function ShiftCategoryDialog({
  isPending,
  onCreateCategory,
}: ShiftCategoryDialogProps) {

  const [catModalOpen, setCatModalOpen] =
    useState(false)

  const [newCatName, setNewCatName] =
    useState('')

  const [newCatStart, setNewCatStart] =
    useState('08:00')

  const [newCatEnd, setNewCatEnd] =
    useState('16:00')

  const [newCatType, setNewCatType] =
    useState<'regular' | 'special' | 'vacation'>(
      'regular',
    )

  const [showHelp, setShowHelp] =
    useState(false)

  const [newCatAbbreviation, setNewCatAbbreviation] =
    useState('')

  const [newCatTimeOfDay, setNewCatTimeOfDay] =
    useState<'morning' | 'noon' | 'night' | 'none'>(
      'morning',
    )

  const [newCatColor, setNewCatColor] =
    useState('#2563eb')

  const [isCreating, setIsCreating] =
    useState(false)


  async function handleAddCategoryInline() {

    if (
      !newCatName.trim() ||
      isCreating
    ) {
      return
    }

    if (
      newCatType !== 'vacation' &&
      newCatStart === newCatEnd
    ) {
      toast.error(
        'Start and end time cannot be exactly identical',
      )

      return
    }

    setIsCreating(true)

    try {

      await onCreateCategory({
        name: newCatName.trim(),

        startTime:
          newCatType === 'vacation'
            ? '00:00'
            : newCatStart,

        endTime:
          newCatType === 'vacation'
            ? '24:00'
            : newCatEnd,

        type: newCatType,

        abbreviation:
          newCatAbbreviation.trim(),

        timeOfDay: newCatTimeOfDay,

        color: newCatColor,
      })


      setNewCatAbbreviation('')
      setNewCatName('')
      setNewCatType('regular')
      setNewCatTimeOfDay('morning')
      setNewCatColor('#2563eb')

      setCatModalOpen(false)

      toast.success(
        'New Shift Category integrated',
      )

    } catch (error) {

      console.error(error)

      toast.error(
        'Failed to add category',
      )

    } finally {

      setIsCreating(false)

    }
  }

  return(
    <Dialog open={catModalOpen} onOpenChange={setCatModalOpen}>
                        <DialogTrigger render={
                          <Button variant="ghost" size="sm" className="h-5 text-[10px] text-primary p-0 hover:bg-transparent flex items-center">
                            <Plus className="size-3 mr-0.5"/> Add New Shift Type
                          </Button>
                        } />
                        <DialogContent className="max-w-md z-[60]">
                          <DialogHeader>
                            <div className="flex items-center justify-between pr-4">
                              <DialogTitle>Configure Custom Shift Type</DialogTitle>
                              <button 
                                type="button" 
                                onClick={() => setShowHelp(!showHelp)}
                                className="text-muted-foreground hover:text-primary transition"
                                title="Show shift definitions help"
                              >
                                <HelpCircle className="size-4" />
                              </button>
                            </div>
                          </DialogHeader>

                          {showHelp && (
                            <div className="text-[11px] bg-muted p-2.5 rounded-lg border flex flex-col gap-1 text-muted-foreground animate-in fade-in duration-150">
                              <p>• <strong className="text-foreground">Regular:</strong> Shifts filled automatically by scheduler rules (e.g. เช้า, บ่าย, ดึก).</p>
                              <p>• <strong className="text-foreground">Special:</strong> One-off ad-hoc events assigned manually only (e.g. อบรม, ประชุม).</p>
                              <p>• <strong className="text-foreground">Vacation / Leave:</strong> Marks employee completely unavailable (e.g. ลาป่วย, ลาพักผ่อน).</p>
                            </div>
                          )}

                          <div className="flex flex-col gap-3 py-2 text-left">
                            <div className="flex flex-col gap-1">
                              <label className="text-xs font-semibold text-muted-foreground">Shift Block Name</label>
                              <Input placeholder="e.g. เวรบ่าย, ลาพักผ่อน" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-xs font-semibold text-muted-foreground">Shorthand Abbreviation Code (ตัวย่อกะ)</label>
                              <Input 
                                placeholder="e.g. ช, บ, ด, ล" 
                                maxLength={3}
                                value={newCatAbbreviation} 
                                onChange={e => setNewCatAbbreviation(e.target.value)} 
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-xs font-semibold text-muted-foreground">Operational Type</label>
                              <select
                                className={cn(nativeSelectClass)}
                                value={newCatType}
                                onChange={(e) => {
                                  const nextType = e.target.value as 'regular' | 'special' | 'vacation'
                                  setNewCatType(nextType)
                                  if (
                                    nextType === 'regular' ||
                                    nextType === 'special'
                                  ) {
                                    setNewCatTimeOfDay('morning')
                                  } else {
                                    setNewCatTimeOfDay('none')
                                  }
                                }}
                              >
                                <option value="regular">Regular Shift (Auto-scheduled)</option>
                                <option value="special">Special Shift (Manual Assign Only)</option>
                                <option value="vacation">Vacation / Leave (Manual Assign Block)</option>
                              </select>
                            </div>

                            {newCatType !== 'vacation' && (
                              <>
                                <div className="flex flex-col gap-1 mt-1 animate-in fade-in duration-200">
                                  <label className="text-xs font-semibold text-muted-foreground">Schedule Classification (ช่วงเวลาของกะสำหรับระบบคำนวณ)</label>
                                  <select
                                    className={cn(nativeSelectClass)}
                                    value={newCatTimeOfDay}
                                    onChange={(e) => setNewCatTimeOfDay(e.target.value as any)}
                                  >
                                    {newCatType === 'special' && (
                                      <option value="none">Standard / Unrestricted (ทั่วไป ไม่ติดเงื่อนไขพิเศษ)</option>
                                    )}
                                    <option value="morning">Morning Shift Block (เวรเช้า)</option>
                                    <option value="noon">Noon Shift Block (เวรบ่าย)</option>
                                    <option value="night">Night Shift Block (เวรดึก)</option>
                                  </select>
                                </div>

                                <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top-1 duration-150">
                                  <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-muted-foreground">Start Time</label>
                                    <Input type="time" value={newCatStart} onChange={e => setNewCatStart(e.target.value)} />
                                  </div>
                                  <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-muted-foreground">End Time</label>
                                    <Input type="time" value={newCatEnd} onChange={e => setNewCatEnd(e.target.value)} />
                                  </div>
                                </div>
                              </>
                            )}

                            {/* FIXED: Placed the color palette matrix here smoothly! */}
                            <div className="flex flex-col gap-1 mt-1">
                              <label className="text-xs font-semibold text-muted-foreground">Select Shift Color Badge</label>
                              <div className="flex flex-wrap gap-2 pt-1">
                                {SHIFT_COLORS.map((hexColor) => (
                                  <button
                                    key={hexColor}
                                    type="button"
                                    onClick={() => setNewCatColor(hexColor)}
                                    className={cn(
                                      "size-6 rounded-full border transition scale-90 hover:scale-100 shadow-sm",
                                      newCatColor === hexColor ? "ring-2 ring-primary border-white" : "border-transparent"
                                    )}
                                    style={{ backgroundColor: hexColor }}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          <DialogFooter>
                            <Button
                                onClick={handleAddCategoryInline}
                                disabled={isPending || isCreating}
                                >
                                {isCreating
                                    ? 'Creating Shift Type...'
                                    : 'Save Shift Type'}
                                </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

  )
}
