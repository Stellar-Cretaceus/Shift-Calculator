
import type {
  AssignmentRejectionReason,
} from '@/lib/scheduler/rules/canAssign'


type HintReasonConfig = {
  label: string
  color: string
}


export const HINT_REASON_CONFIG:
  Record<AssignmentRejectionReason, HintReasonConfig> = {

  EMPLOYEE_HAS_NO_TITLE: {
    label: 'Missing title',
    color: '#a78bfa',
  },

  ROLE_NOT_ALLOWED: {
    label: 'Role permission',
    color: '#a78bfa',
  },

  CATEGORY_NOT_ALLOWED: {
    label: 'Category permission',
    color: '#a78bfa',
  },

  LOCATION_NOT_ALLOWED: {
    label: 'Location permission',
    color: '#a78bfa',
  },

  NOT_AVAILABLE: {
    label: 'Unavailable',
    color: '#2dd4bf',
  },

  BLOCKED_BY_LOCKED_SHIFT: {
    label: 'Locked shift',
    color: '#f87171',
  },

  DAILY_COMBINATION_VIOLATION: {
    label: 'Shift conflict',
    color: '#f87171',
  },

  SHIFT_SEQUENCE_VIOLATION: {
    label: 'Shift sequence',
    color: '#fbbf24',
  },

  CONSECUTIVE_DOUBLE_SHIFT: {
    label: 'Double shift',
    color: '#fb923c',
  },

  FATIGUE_REST_REQUIRED: {
    label: 'Rest required',
    color: '#60a5fa',
  },

  CONSECUTIVE_NIGHT_LIMIT: {
    label: 'Night streak',
    color: '#818cf8',
  },

  CONSECUTIVE_NOON_LIMIT: {
    label: 'Noon streak',
    color: '#fb923c',
  },

  CONSECUTIVE_LATE_LIMIT: {
    label: 'Late shift streak',
    color: '#c084fc',
  },

  ROLE_SLOT_FULL: {
    label: 'Role slot full',
    color: '#94a3b8',
  },

  ALREADY_ASSIGNED_TO_BLOCK: {
    label: 'Duplicate assignment',
    color: '#f87171',
  },

  PAIRING_DEAD_END: {
    label: 'Staff pairing',
    color: '#f472b6',
  },

}


export type HintFilter =
  | 'possible'
  | AssignmentRejectionReason
