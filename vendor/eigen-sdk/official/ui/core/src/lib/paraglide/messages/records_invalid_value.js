/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown> }} Records_Invalid_ValueInputs */

const en_records_invalid_value = /** @type {(inputs: Records_Invalid_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`That is not a valid ${i?.attribute}.`)
};

const de_records_invalid_value = /** @type {(inputs: Records_Invalid_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Das ist kein gültiger Wert für ${i?.attribute}.`)
};

/**
* | output |
* | --- |
* | "That is not a valid {attribute}." |
*
* @param {Records_Invalid_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_invalid_value = /** @type {((inputs: Records_Invalid_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Invalid_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_invalid_value(inputs)
	return en_records_invalid_value(inputs)
});