<!--
@component
A part with no primitive behind it, like React's internal `Part`: a `data-slot`, state attributes,
and the same `render` and `children` snippets ui-sdk's parts take. The caller's props win over
`attrs`, as in React.
-->
<script lang="ts" generics="State">
import type { Snippet } from "svelte"

type Attributes = { [attribute: string]: unknown }
type Render = Snippet<[{ props: Attributes; state: State; children?: Snippet<[State]> }]>

let {
  tag,
  slot,
  state,
  attrs = {},
  props,
}: {
  tag: string
  slot: string
  state: State
  attrs?: Record<string, unknown>
  props: { render?: Render; children?: Snippet<[State]>; [attribute: string]: unknown }
} = $props()

const merged = $derived.by(() => {
  const { render: _render, children: _children, ...rest } = props
  return { "data-slot": slot, ...attrs, ...rest } as Attributes
})
</script>

{#if props.render}
  {@render props.render({ props: merged, state, children: props.children })}
{:else}
  <svelte:element this={tag} {...merged}>{@render props.children?.(state)}</svelte:element>
{/if}
