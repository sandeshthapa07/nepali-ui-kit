import type { Lang } from "@nepali-ui/core"
import { defineComponent, type InjectionKey, inject, provide, reactive } from "vue"

export interface NepaliUISettings {
  lang: Lang
  digits: Lang
  weekStartsOn: number
}

const KEY: InjectionKey<NepaliUISettings> = Symbol("nepali-ui")
const DEFAULTS: NepaliUISettings = { lang: "ne", digits: "ne", weekStartsOn: 0 }

/** The settings from the nearest `NepaliUIProvider`, or the defaults. Call it in `setup`. */
export function useNepaliUI(): NepaliUISettings {
  return inject(KEY, DEFAULTS)
}

/**
 * Defaults for every Nepali UI component inside it: `lang`, `digits`, `weekStartsOn`. A
 * component's own prop always wins, and providers nest.
 */
export const NepaliUIProvider = defineComponent({
  name: "NepaliUIProvider",
  props: {
    lang: { type: String as () => Lang, default: undefined },
    digits: { type: String as () => Lang, default: undefined },
    weekStartsOn: { type: Number, default: undefined },
  },
  setup(props, { slots }) {
    const outer = useNepaliUI()
    const settings = reactive({
      get lang() {
        return props.lang ?? outer.lang
      },
      get digits() {
        return props.digits ?? props.lang ?? outer.digits
      },
      get weekStartsOn() {
        return props.weekStartsOn ?? outer.weekStartsOn
      },
    })
    provide(KEY, settings)
    return () => slots.default?.()
  },
})
