/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Add_SortInputs */

const en_records_add_sort = /** @type {(inputs: Records_Add_SortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add sort`)
};

const de_records_add_sort = /** @type {(inputs: Records_Add_SortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sortierung hinzufügen`)
};

/**
* | output |
* | --- |
* | "Add sort" |
*
* @param {Records_Add_SortInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_add_sort = /** @type {((inputs?: Records_Add_SortInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Add_SortInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_add_sort(inputs)
	return en_records_add_sort(inputs)
});