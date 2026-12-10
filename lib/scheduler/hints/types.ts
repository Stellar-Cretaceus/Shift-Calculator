import type {
  AssignmentRejectionReason,
} from '../rules/canAssign'


export type HintDestination = {
  employeeId: number
  date: string
}


export type HintReasonDetail = {
  reason: AssignmentRejectionReason
  relatedShiftIds: number[]
}


export type HintRejection = {
  employeeId: number
  date: string

  reasons: AssignmentRejectionReason[]

  details: HintReasonDetail[]
}


export type ShiftHintResult = {
  shiftId: number

  evaluatedCount: number

  destinations: HintDestination[]

  rejections: HintRejection[]
}