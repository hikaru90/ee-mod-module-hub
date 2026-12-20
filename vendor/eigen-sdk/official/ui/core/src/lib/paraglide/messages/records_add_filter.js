/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Add_FilterInputs */

const en_records_add_filter = /** @type {(inputs: Records_Add_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add filter…`)
};

const de_records_add_filter = /** @type {(inputs: Records_Add_FilterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Filter hinzufügen…`)
};

/**
* | output |
* | --- |
* | "Add filter…" |
*
* @param {Records_Add_FilterInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_add_filter = /** @type {((inputs?: Records_Add_FilterInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Add_FilterInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_add_filter(inputs)
	return en_records_add_filter(inputs)
});