/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sum_NoneInputs */

const en_records_sum_none = /** @type {(inputs: Records_Sum_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No sum`)
};

const de_records_sum_none = /** @type {(inputs: Records_Sum_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keine Summe`)
};

/**
* | output |
* | --- |
* | "No sum" |
*
* @param {Records_Sum_NoneInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sum_none = /** @type {((inputs?: Records_Sum_NoneInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sum_NoneInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sum_none(inputs)
	return en_records_sum_none(inputs)
});