/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Save_As_NewInputs */

const en_records_save_as_new = /** @type {(inputs: Records_Save_As_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save as new view`)
};

const de_records_save_as_new = /** @type {(inputs: Records_Save_As_NewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Als neue Ansicht speichern`)
};

/**
* | output |
* | --- |
* | "Save as new view" |
*
* @param {Records_Save_As_NewInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_save_as_new = /** @type {((inputs?: Records_Save_As_NewInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Save_As_NewInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_save_as_new(inputs)
	return en_records_save_as_new(inputs)
});