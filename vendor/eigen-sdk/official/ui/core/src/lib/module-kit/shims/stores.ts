/** `$app/stores` inside a module island. Supported: page (a store of the `$app/state` page). */
import { toStore } from 'svelte/store'
import { page as pageState } from './state'

export const page = toStore(() => ({
  url: pageState.url,
  params: pageState.params,
  data: pageState.data,
  form: pageState.form,
  status: pageState.status,
  error: pageState.error,
  route: pageState.route,
  state: pageState.state,
}))
