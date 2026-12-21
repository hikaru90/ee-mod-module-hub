/**
 * The alert dialog (drive on the SDK: the sheet editor's data-validation refusal and confirm): the
 * core's components (src/lib/components/ui/alert-dialog, bits-ui), the parts a module uses — not the
 * core's whole index, so a module repo vendors only these (the kit's bound, scripts/sdk-vendor.mjs).
 * Read as `AlertDialog.Root`, `AlertDialog.Content`, … from the kit.
 */
export { default as Root } from './core/src/lib/components/ui/alert-dialog/alert-dialog.svelte'
export { default as Content } from './core/src/lib/components/ui/alert-dialog/alert-dialog-content.svelte'
export { default as Header } from './core/src/lib/components/ui/alert-dialog/alert-dialog-header.svelte'
export { default as Title } from './core/src/lib/components/ui/alert-dialog/alert-dialog-title.svelte'
export { default as Description } from './core/src/lib/components/ui/alert-dialog/alert-dialog-description.svelte'
export { default as Footer } from './core/src/lib/components/ui/alert-dialog/alert-dialog-footer.svelte'
export { default as Cancel } from './core/src/lib/components/ui/alert-dialog/alert-dialog-cancel.svelte'
export { default as Action } from './core/src/lib/components/ui/alert-dialog/alert-dialog-action.svelte'
export { default as Trigger } from './core/src/lib/components/ui/alert-dialog/alert-dialog-trigger.svelte'
