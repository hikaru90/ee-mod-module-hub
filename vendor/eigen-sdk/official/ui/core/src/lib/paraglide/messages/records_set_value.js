/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Set_ValueInputs */

const en_records_set_value = /** @type {(inputs: Records_Set_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Set a value`)
};

const de_records_set_value = /** @type {(inputs: Records_Set_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wert eintragen`)
};

/**
* | output |
* | --- |
* | "Set a value" |
*
* @param {Records_Set_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_set_value = /** @type {((inputs?: Records_Set_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Set_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_set_value(inputs)
	return en_records_set_value(inputs)
});