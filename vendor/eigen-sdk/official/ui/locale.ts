/**
 * The UI language alone (the core's paraglide locale), for a module's plain `.ts` label files that
 * must not pull the Svelte kit (`./index.ts`) into a server or unit-test import. Same function as the
 * kit's `uiLocale`.
 */
export { getLocale as uiLocale } from './core/src/lib/paraglide/runtime'
