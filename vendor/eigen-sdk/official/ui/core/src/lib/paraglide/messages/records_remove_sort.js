/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Remove_SortInputs */

const en_records_remove_sort = /** @type {(inputs: Records_Remove_SortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remove this sort`)
};

const de_records_remove_sort = /** @type {(inputs: Records_Remove_SortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diese Sortierung entfernen`)
};

/**
* | output |
* | --- |
* | "Remove this sort" |
*
* @param {Records_Remove_SortInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_remove_sort = /** @type {((inputs?: Records_Remove_SortInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Remove_SortInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_remove_sort(inputs)
	return en_records_remove_sort(inputs)
});