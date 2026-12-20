<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import Plus from '@lucide/svelte/icons/plus'
  import X from '@lucide/svelte/icons/x'
  import { Button } from '../ui/button'
  import { m } from '../../paraglide/messages.js'
  import { moveRow, newRow, type AgendaRow } from './agenda-rows'

  /**
   * The agenda editor (wish round 12-10): ordered points, each a title and
   * optional planned minutes — add, rename, reorder, remove. Self-contained:
   * Calls' New call dialog and agenda overlay and Calendar's event dialog bind `rows` and
   * turn them into the server's input with agendaInput (agenda-rows.ts); modules reach it through the SDK UI kit.
   * `dark`: on the call screen's dark stage.
   */
  let { rows = $bindable(), dark = false }: { rows: AgendaRow[]; dark?: boolean } = $props()

  const field = $derived(
    dark
      ? 'h-8 rounded-md border border-white/15 bg-white/5 px-2 text-sm text-neutral-50 placeholder:text-neutral-500'
      : 'h-8 rounded-md border border-input bg-background px-2 text-sm',
  )
  const icon = $derived(dark ? 'text-neutral-400 hover:bg-white/10 hover:text-white disabled:opacity-30' : 'text-muted-foreground disabled:opacity-30')

  function add() {
    rows = [...rows, newRow()]
  }
  function remove(i: number) {
    rows = rows.filter((_r, n) => n !== i)
  }
  function move(i: number, by: -1 | 1) {
    rows = moveRow(rows, i, by)
  }
</script>

<div class="flex flex-col gap-1.5" data-testid="agenda-field">
  {#each rows as row, i (row.key)}
    <div class="flex items-center gap-1.5" data-testid="agenda-field-row">
      <span class={['w-4 shrink-0 text-right text-xs tabular-nums', dark ? 'text-neutral-500' : 'text-muted-foreground']}>{i + 1}</span>
      <input
        class={[field, 'min-w-0 flex-1']}
        bind:value={row.title}
        maxlength={200}
        placeholder={m.calls_agenda_point_placeholder()}
        aria-label={m.calls_agenda_point_title({ n: i + 1 })}
        data-testid="agenda-field-title"
      />
      <input
        class={[field, 'w-16 shrink-0']}
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength={3}
        bind:value={row.minutes}
        placeholder={m.calls_agenda_minutes_placeholder()}
        aria-label={m.calls_agenda_point_minutes({ n: i + 1 })}
        data-testid="agenda-field-minutes"
      />
      <Button variant="ghost" size="icon-xs" class={icon} disabled={i === 0} aria-label={m.calls_agenda_move_up()} onclick={() => move(i, -1)}
        ><ArrowUp class="size-3.5" /></Button
      >
      <Button
        variant="ghost"
        size="icon-xs"
        class={icon}
        disabled={i === rows.length - 1}
        aria-label={m.calls_agenda_move_down()}
        onclick={() => move(i, 1)}><ArrowDown class="size-3.5" /></Button
      >
      <Button variant="ghost" size="icon-xs" class={icon} aria-label={m.calls_agenda_remove_point()} onclick={() => remove(i)}
        ><X class="size-3.5" /></Button
      >
    </div>
  {/each}
  <Button
    variant="ghost"
    size="xs"
    class={['self-start', dark ? 'text-neutral-300 hover:bg-white/10 hover:text-white' : 'text-muted-foreground']}
    data-testid="agenda-field-add"
    onclick={add}><Plus class="size-3.5" /> {m.calls_agenda_add_point()}</Button
  >
</div>
