/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_SumInputs */

const en_records_sum = /** @type {(inputs: Records_SumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sum of`)
};

const de_records_sum = /** @type {(inputs: Records_SumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Summe von`)
};

/**
* | output |
* | --- |
* | "Sum of" |
*
* @param {Records_SumInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sum = /** @type {((inputs?: Records_SumInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_SumInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sum(inputs)
	return en_records_sum(inputs)
});