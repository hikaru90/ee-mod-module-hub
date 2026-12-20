/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown> }} Records_Filter_ValueInputs */

const en_records_filter_value = /** @type {(inputs: Records_Filter_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Value for ${i?.attribute}`)
};

const de_records_filter_value = /** @type {(inputs: Records_Filter_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Wert für ${i?.attribute}`)
};

/**
* | output |
* | --- |
* | "Value for {attribute}" |
*
* @param {Records_Filter_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_filter_value = /** @type {((inputs: Records_Filter_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Filter_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_filter_value(inputs)
	return en_records_filter_value(inputs)
});