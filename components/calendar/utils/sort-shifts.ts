
import type {
  Shift,
  ShiftCategory,
} from '@/lib/types'


const TIME_OF_DAY_ORDER: Record<string, number> = {
  morning: 1,
  noon: 2,
  night: 3,
  none: 4,
}


/**
 * Sort shifts by time of day:
 *
 * Morning -> Noon -> Night -> Others
 *
 * Return a new array without mutating the input.
 */
export function sortShiftsByTimeOfDay(
  shifts: Shift[],
  categories: ShiftCategory[],
): Shift[] {

  const categoryById = new Map(
    categories.map(category => [
      category.id,
      category,
    ]),
  )


  return [...shifts].sort((a, b) => {

    const categoryA =
      categoryById.get(a.categoryId)

    const categoryB =
      categoryById.get(b.categoryId)


    const rankA =
      TIME_OF_DAY_ORDER[
        categoryA?.timeOfDay ?? 'none'
      ] ?? 4

    const rankB =
      TIME_OF_DAY_ORDER[
        categoryB?.timeOfDay ?? 'none'
      ] ?? 4


    return rankA - rankB
  })
}
