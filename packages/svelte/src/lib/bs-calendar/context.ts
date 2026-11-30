import type { BsCalendarCell } from "@nepali-ui/primitives"
import { getContext, setContext } from "svelte"

export type GridState = { month: string; rows: BsCalendarCell[][]; weekdays: number[] }

const GRID = Symbol("bs-calendar-grid")

export function provideGrid(grid: { readonly state: GridState }): void {
  setContext(GRID, grid)
}

export function useGrid(part: string): { readonly state: GridState } {
  const grid = getContext<{ readonly state: GridState } | undefined>(GRID)
  if (!grid) throw new Error(`${part} must be used inside <BsCalendarGrid>.`)
  return grid
}
