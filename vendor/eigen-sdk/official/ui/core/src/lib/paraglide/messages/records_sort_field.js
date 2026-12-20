/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sort_FieldInputs */

const en_records_sort_field = /** @type {(inputs: Records_Sort_FieldInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sort by field`)
};

const de_records_sort_field = /** @type {(inputs: Records_Sort_FieldInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sortieren nach Feld`)
};

/**
* | output |
* | --- |
* | "Sort by field" |
*
* @param {Records_Sort_FieldInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sort_field = /** @type {((inputs?: Records_Sort_FieldInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sort_FieldInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sort_field(inputs)
	return en_records_sort_field(inputs)
});