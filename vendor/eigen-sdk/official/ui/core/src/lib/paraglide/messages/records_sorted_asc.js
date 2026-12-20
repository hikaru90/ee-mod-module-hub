/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sorted_AscInputs */

const en_records_sorted_asc = /** @type {(inputs: Records_Sorted_AscInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sorted ascending`)
};

const de_records_sorted_asc = /** @type {(inputs: Records_Sorted_AscInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufsteigend sortiert`)
};

/**
* | output |
* | --- |
* | "Sorted ascending" |
*
* @param {Records_Sorted_AscInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sorted_asc = /** @type {((inputs?: Records_Sorted_AscInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sorted_AscInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sorted_asc(inputs)
	return en_records_sorted_asc(inputs)
});