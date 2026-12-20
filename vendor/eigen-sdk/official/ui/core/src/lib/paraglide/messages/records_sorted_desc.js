/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sorted_DescInputs */

const en_records_sorted_desc = /** @type {(inputs: Records_Sorted_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sorted descending`)
};

const de_records_sorted_desc = /** @type {(inputs: Records_Sorted_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Absteigend sortiert`)
};

/**
* | output |
* | --- |
* | "Sorted descending" |
*
* @param {Records_Sorted_DescInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sorted_desc = /** @type {((inputs?: Records_Sorted_DescInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sorted_DescInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sorted_desc(inputs)
	return en_records_sorted_desc(inputs)
});