
'use client'

import {
  useState,
  useEffect,
  useMemo,
  useRef
} from 'react'

import type { Employee } from '@/lib/types'

import type {
  EmployeeDropPosition,
} from '../utils/shift-drag-data'

const EMPLOYEE_ORDER_KEY =
  'scheduler-employee-order'


export function useEmployeeOrder(
  employees: Employee[],
) {

  const [employeeOrder, setEmployeeOrder] =
    useState<number[]>([])

  const [draggingEmployeeId, setDraggingEmployeeId] =
    useState<number | null>(null)

  const draggingEmployeeRef =
    useRef<number | null>(null)


  // ============================================
  // Restore saved employee order
  // ============================================

  useEffect(() => {

    const validIds =
      employees.map(employee => employee.id)

    try {

      const stored = localStorage.getItem(
        EMPLOYEE_ORDER_KEY,
      )

      if (!stored) {
        setEmployeeOrder(validIds)
        return
      }

      const savedIds =
        JSON.parse(stored) as number[]

      const preservedIds =
        savedIds.filter(id =>
          validIds.includes(id),
        )

      const newIds =
        validIds.filter(id =>
          !preservedIds.includes(id),
        )

      setEmployeeOrder([
        ...preservedIds,
        ...newIds,
      ])

    } catch {

      setEmployeeOrder(validIds)

    }

  }, [employees])


  // ============================================
  // Persist employee order
  // ============================================

  useEffect(() => {

    if (employeeOrder.length === 0) {
      return
    }

    try {

      localStorage.setItem(
        EMPLOYEE_ORDER_KEY,
        JSON.stringify(employeeOrder),
      )

    } catch (error) {

      console.warn(
        'Failed to save employee order',
        error,
      )

    }

  }, [employeeOrder])


  // ============================================
  // Derive sorted employees
  // ============================================

  const sortedEmployees = useMemo(() => {

    if (employeeOrder.length === 0) {
      return employees
    }

    const employeeById = new Map(
      employees.map(employee => [
        employee.id,
        employee,
      ]),
    )

    return employeeOrder
      .map(id => employeeById.get(id))
      .filter(
        (employee): employee is Employee =>
          employee !== undefined,
      )

  }, [employees, employeeOrder])


  
  function handleEmployeeDragStart(
    employeeId: number,
  ) {

    draggingEmployeeRef.current =
      employeeId

    setDraggingEmployeeId(
      employeeId,
    )
  }


  function handleEmployeeDragEnd() {

    draggingEmployeeRef.current =
      null

    setDraggingEmployeeId(null)

  }



  // ============================================
  // Employee drop / reorder
  // ============================================

  
  function handleEmployeeDrop(

    targetEmployeeId: number,

    position: EmployeeDropPosition = 'before',

  ) {

    const sourceEmployeeId =
      draggingEmployeeRef.current


    if (
      sourceEmployeeId === null ||
      sourceEmployeeId === targetEmployeeId
    ) {

      handleEmployeeDragEnd()

      return
    }


    setEmployeeOrder(previous => {

      const currentOrder =
        previous.length > 0

          ? previous

          : employees.map(employee => employee.id)


      // Verify that both employees exist.
      if (
        !currentOrder.includes(sourceEmployeeId) ||
        !currentOrder.includes(targetEmployeeId)
      ) {
        return previous
      }


      // Remove the dragged employee first.
      const nextOrder =
        currentOrder.filter(
          id => id !== sourceEmployeeId,
        )


      // Find the target AFTER removing the source.
      const targetIndex =
        nextOrder.indexOf(targetEmployeeId)


      const insertionIndex =

        position === 'after'

          ? targetIndex + 1

          : targetIndex


      nextOrder.splice(
        insertionIndex,
        0,
        sourceEmployeeId,
      )


      return nextOrder

    })


    handleEmployeeDragEnd()

  }



  // ============================================
  // Public hook interface
  // ============================================

  return {
    sortedEmployees,

    draggingEmployeeId,

    handleEmployeeDragStart,

    handleEmployeeDragEnd,

    handleEmployeeDrop,
  }
}
