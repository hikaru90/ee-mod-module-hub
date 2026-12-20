/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sort_DescInputs */

const en_records_sort_desc = /** @type {(inputs: Records_Sort_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sort descending`)
};

const de_records_sort_desc = /** @type {(inputs: Records_Sort_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Absteigend sortieren`)
};

/**
* | output |
* | --- |
* | "Sort descending" |
*
* @param {Records_Sort_DescInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sort_desc = /** @type {((inputs?: Records_Sort_DescInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sort_DescInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sort_desc(inputs)
	return en_records_sort_desc(inputs)
});