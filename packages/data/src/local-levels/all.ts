// Every local level at once, for servers and scripts that don't want to load provinces lazily.
// Import it from "@nepali-ui/data/local-levels"; browsers should prefer `loadLocalLevels`.
import type { LocalLevel } from "../types"
import { LOCAL_LEVELS as P1 } from "./province-1"
import { LOCAL_LEVELS as P2 } from "./province-2"
import { LOCAL_LEVELS as P3 } from "./province-3"
import { LOCAL_LEVELS as P4 } from "./province-4"
import { LOCAL_LEVELS as P5 } from "./province-5"
import { LOCAL_LEVELS as P6 } from "./province-6"
import { LOCAL_LEVELS as P7 } from "./province-7"

/** All 753 local levels, Koshi first. */
export const LOCAL_LEVELS: readonly LocalLevel[] = [...P1, ...P2, ...P3, ...P4, ...P5, ...P6, ...P7]

/** The local levels of a district, synchronously. */
export function getLocalLevels(districtId: string): LocalLevel[] {
  return LOCAL_LEVELS.filter((level) => level.districtId === districtId)
}

/** A local level by its id, synchronously. */
export function getLocalLevel(id: string): LocalLevel | undefined {
  return LOCAL_LEVELS.find((level) => level.id === id)
}
