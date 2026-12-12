/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_App_UpdatedInputs */

const en_ui_app_updated = /** @type {(inputs: Ui_App_UpdatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`eigenEnterprise was updated — reload to open this.`)
};

const de_ui_app_updated = /** @type {(inputs: Ui_App_UpdatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`eigenEnterprise wurde aktualisiert – lade neu, um das zu öffnen.`)
};

/**
* | output |
* | --- |
* | "eigenEnterprise was updated — reload to open this." |
*
* @param {Ui_App_UpdatedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_app_updated = /** @type {((inputs?: Ui_App_UpdatedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_App_UpdatedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_app_updated(inputs)
	return en_ui_app_updated(inputs)
});