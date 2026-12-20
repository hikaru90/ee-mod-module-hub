/**
 * `$app/forms` inside a module island. `enhance` follows SvelteKit's contract: the optional
 * `submit` callback may cancel, and may return a callback that gets `{ result, update }`; the post
 * itself goes through the core (`IslandHostApi.submit`) with the `formData` captured at submit time,
 * as SvelteKit sends it: a submit button the callback disables (`disabled={pending}`) still sends
 * its name/value, and changes to `formData` inside `submit` go along. Supported: enhance,
 * applyAction, deserialize.
 */
import { parse } from 'devalue'
import { island, islandHost, islandProps } from './island.svelte'

export type ActionResult =
  | { type: 'success'; status: number; data?: Record<string, unknown> }
  | { type: 'failure'; status: number; data?: Record<string, unknown> }
  | { type: 'redirect'; status: number; location: string }
  | { type: 'error'; status?: number; error: unknown }

type SubmitInput = {
  action: URL
  formData: FormData
  formElement: HTMLFormElement
  controller: AbortController
  submitter: HTMLElement | null
  cancel: () => void
}
type UpdateOpts = { reset?: boolean; invalidateAll?: boolean }
type AfterInput = {
  action: URL
  formData: FormData
  formElement: HTMLFormElement
  result: ActionResult
  update: (opts?: UpdateOpts) => Promise<void>
}
type Submit = (
  input: SubmitInput,
) =>
  | void
  | ((input: AfterInput) => void | Promise<void>)
  | Promise<void | ((input: AfterInput) => void | Promise<void>)>

function asResult(value: unknown): ActionResult {
  const r = value as ActionResult | null
  if (
    !r ||
    typeof r !== 'object' ||
    !['success', 'failure', 'redirect', 'error'].includes(r.type)
  ) {
    throw new Error('module island: the host returned no ActionResult from submit')
  }
  return r
}

/**
 * An action response body (a `fetch` to `?/name` with `x-sveltekit-action`) as an ActionResult, as
 * SvelteKit's `deserialize`: `data` is devalue-encoded. The core defines no custom transport, so
 * no decoders.
 */
export function deserialize(result: string): ActionResult {
  const parsed = JSON.parse(result) as ActionResult & { data?: unknown }
  if (typeof parsed.data === 'string') parsed.data = parse(parsed.data) as Record<string, unknown>
  return parsed
}

/** Apply a result without reloading: form prop for success/failure, goto for redirect, throw for error. */
export async function applyAction(result: ActionResult): Promise<void> {
  if (result.type === 'success' || result.type === 'failure') {
    island.props = { ...islandProps(), form: result.data ?? null }
    return
  }
  if (result.type === 'redirect') return islandHost().goto(result.location, { invalidateAll: true })
  throw result.error
}

export function enhance(form: HTMLFormElement, submit: Submit = () => {}): { destroy: () => void } {
  async function onsubmit(event: SubmitEvent) {
    event.preventDefault()
    const submitter = (event.submitter as HTMLButtonElement | HTMLInputElement | null) ?? null
    const action = new URL(
      submitter?.hasAttribute('formaction') ? submitter.formAction : form.action,
    )
    const formData = new FormData(form, submitter)
    let cancelled = false
    const after = await submit({
      action,
      formData,
      formElement: form,
      controller: new AbortController(),
      submitter,
      cancel: () => {
        cancelled = true
      },
    })
    if (cancelled) return
    const result = asResult(await islandHost().submit(form, submitter, formData))
    const update = async ({ reset = true, invalidateAll = true }: UpdateOpts = {}) => {
      if (result.type === 'success' && reset) form.reset()
      await applyAction(result)
      if ((result.type === 'success' || result.type === 'failure') && invalidateAll) {
        await islandHost().invalidateAll()
      }
    }
    if (typeof after === 'function')
      await after({ action, formData, formElement: form, result, update })
    else await update()
  }
  form.addEventListener('submit', onsubmit)
  return { destroy: () => form.removeEventListener('submit', onsubmit) }
}
