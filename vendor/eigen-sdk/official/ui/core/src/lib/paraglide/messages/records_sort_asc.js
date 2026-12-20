/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sort_AscInputs */

const en_records_sort_asc = /** @type {(inputs: Records_Sort_AscInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sort ascending`)
};

const de_records_sort_asc = /** @type {(inputs: Records_Sort_AscInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufsteigend sortieren`)
};

/**
* | output |
* | --- |
* | "Sort ascending" |
*
* @param {Records_Sort_AscInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sort_asc = /** @type {((inputs?: Records_Sort_AscInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sort_AscInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sort_asc(inputs)
	return en_records_sort_asc(inputs)
});