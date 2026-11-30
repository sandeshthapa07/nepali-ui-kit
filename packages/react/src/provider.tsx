"use client"

import type { Lang } from "@nepali-ui/core"
import * as React from "react"

export interface NepaliUISettings {
  /** Script of names and labels. Default `"ne"`. */
  lang: Lang
  /** Script of digits. Default: `lang`. */
  digits: Lang
  /** First weekday of calendars, 0 = Sunday (default) … 6 = Saturday. */
  weekStartsOn: number
}

const DEFAULTS: NepaliUISettings = { lang: "ne", digits: "ne", weekStartsOn: 0 }

const NepaliUIContext = React.createContext<NepaliUISettings>(DEFAULTS)

export interface NepaliUIProviderProps extends Partial<NepaliUISettings> {
  children?: React.ReactNode
}

/**
 * Defaults for every Nepali UI component inside it. A component's own prop always wins.
 * Providers nest: an inner one only changes what it sets.
 */
export function NepaliUIProvider({ children, lang, digits, weekStartsOn }: NepaliUIProviderProps) {
  const outer = React.useContext(NepaliUIContext)
  const value = React.useMemo<NepaliUISettings>(
    () => ({
      lang: lang ?? outer.lang,
      digits: digits ?? lang ?? outer.digits,
      weekStartsOn: weekStartsOn ?? outer.weekStartsOn,
    }),
    [outer, lang, digits, weekStartsOn],
  )
  return <NepaliUIContext.Provider value={value}>{children}</NepaliUIContext.Provider>
}

/** The settings from the nearest `NepaliUIProvider`, or the defaults. */
export function useNepaliUI(): NepaliUISettings {
  return React.useContext(NepaliUIContext)
}
