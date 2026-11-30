import type { Lang } from "@nepali-ui/core"
import { RomanTyper } from "@nepali-ui/primitives"

/** A KeyboardEvent that switches romanized typing: Ctrl+Space or Ctrl+. */
export function isRomanToggle(event: KeyboardEvent): boolean {
  return event.ctrlKey && (event.key === " " || event.key === ".")
}

/**
 * The typing engine behind NepaliTextInput and NepaliTextarea, for wiring romanized typing into any
 * text field. Give `apply` the field's current and new text on each edit; it returns the text to
 * show. Letters typed at the end are held as the current word and shown in Devanagari. A change from
 * outside (a reset, a bound value) ends the word.
 */
export function createRomanTyping(digits: () => Lang | undefined = () => undefined) {
  let script = digits() ?? "ne"
  let typer = new RomanTyper({ digits: script })
  let last: string | null = null

  return {
    apply(current: string, next: string, enabled = true): string {
      const wanted = digits() ?? "ne"
      if (wanted !== script) {
        script = wanted
        typer = new RomanTyper({ digits: script })
      }
      if (last !== current) typer.reset()
      const text = typer.apply(current, next, enabled)
      last = text
      return text
    },
    reset(): void {
      typer.reset()
    },
    /** The romanized letters of the word being typed, for a hint like "namas → नमस". */
    get buffer(): string {
      return typer.buffer
    },
  }
}
