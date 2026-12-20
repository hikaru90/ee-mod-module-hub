<script lang="ts">
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right'
  import CalendarDays from '@lucide/svelte/icons/calendar-days'
  import CaseSensitive from '@lucide/svelte/icons/case-sensitive'
  import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down'
  import CircleDot from '@lucide/svelte/icons/circle-dot'
  import Coins from '@lucide/svelte/icons/coins'
  import Globe from '@lucide/svelte/icons/globe'
  import Hash from '@lucide/svelte/icons/hash'
  import Mail from '@lucide/svelte/icons/mail'
  import Phone from '@lucide/svelte/icons/phone'
  import Sparkles from '@lucide/svelte/icons/sparkles'
  import SquareCheck from '@lucide/svelte/icons/square-check'
  import User from '@lucide/svelte/icons/user'
  import type { AttributeType } from './types'

  /** The small glyph of an attribute type (table headers, the record page's fields, pickers). */
  let { type, class: className = 'size-3.5' }: { type: AttributeType; class?: string } = $props()

  const ICONS = {
    text: CaseSensitive,
    number: Hash,
    currency: Coins,
    date: CalendarDays,
    checkbox: SquareCheck,
    select: ChevronsUpDown,
    status: CircleDot,
    member: User,
    record: ArrowUpRight,
    email: Mail,
    phone: Phone,
    url: Globe,
    ai: Sparkles,
  } as const
  const Icon = $derived(ICONS[type])
</script>

<Icon class="shrink-0 text-muted-foreground {className}" aria-hidden="true" data-type-icon={type} />
