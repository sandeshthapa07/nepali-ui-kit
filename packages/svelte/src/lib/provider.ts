import type { Lang } from "@nepali-ui/core"
import { getContext, setContext } from "svelte"

export interface NepaliUISettings {
  lang: Lang
  digits: Lang
  weekStartsOn: number
}

const KEY = Symbol("nepali-ui")
const DEFAULTS: NepaliUISettings = { lang: "ne", digits: "ne", weekStartsOn: 0 }

/** The settings from the nearest `NepaliUIProvider`, or the defaults. Call it in a component's script. */
export function useNepaliUI(): NepaliUISettings {
  return getContext<NepaliUISettings | undefined>(KEY) ?? DEFAULTS
}

/** Provides settings to the components inside; `NepaliUIProvider` calls it. */
export function provideNepaliUI(settings: NepaliUISettings): void {
  setContext(KEY, settings)
}
