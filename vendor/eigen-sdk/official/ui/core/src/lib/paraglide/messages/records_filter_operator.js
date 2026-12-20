/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown> }} Records_Filter_OperatorInputs */

const en_records_filter_operator = /** @type {(inputs: Records_Filter_OperatorInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`How to compare ${i?.attribute}`)
};

const de_records_filter_operator = /** @type {(inputs: Records_Filter_OperatorInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Vergleich für ${i?.attribute}`)
};

/**
* | output |
* | --- |
* | "How to compare {attribute}" |
*
* @param {Records_Filter_OperatorInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_filter_operator = /** @type {((inputs: Records_Filter_OperatorInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Filter_OperatorInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_filter_operator(inputs)
	return en_records_filter_operator(inputs)
});