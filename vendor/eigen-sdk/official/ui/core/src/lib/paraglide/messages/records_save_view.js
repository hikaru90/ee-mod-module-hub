/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Save_ViewInputs */

const en_records_save_view = /** @type {(inputs: Records_Save_ViewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save view`)
};

const de_records_save_view = /** @type {(inputs: Records_Save_ViewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ansicht speichern`)
};

/**
* | output |
* | --- |
* | "Save view" |
*
* @param {Records_Save_ViewInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_save_view = /** @type {((inputs?: Records_Save_ViewInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Save_ViewInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_save_view(inputs)
	return en_records_save_view(inputs)
});