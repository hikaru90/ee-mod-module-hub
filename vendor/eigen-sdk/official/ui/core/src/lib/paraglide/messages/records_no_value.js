/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_No_ValueInputs */

const en_records_no_value = /** @type {(inputs: Records_No_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No value`)
};

const de_records_no_value = /** @type {(inputs: Records_No_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kein Wert`)
};

/**
* | output |
* | --- |
* | "No value" |
*
* @param {Records_No_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_no_value = /** @type {((inputs?: Records_No_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_No_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_no_value(inputs)
	return en_records_no_value(inputs)
});