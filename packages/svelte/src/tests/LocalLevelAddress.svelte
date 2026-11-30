<script lang="ts">
import type { LocalLevel } from "@nepali-ui/data"
import { AddressFields, AddressMunicipality, AddressWard } from "../lib/index.js"

let { levels }: { levels: LocalLevel[] } = $props()
</script>

<AddressFields
  lang="en"
  defaultValue={{ provinceId: 3, districtId: "kathmandu" }}
  localLevels={async (districtId) => levels.filter((level) => level.districtId === districtId)}
>
  <AddressMunicipality />
  <AddressWard />
</AddressFields>
