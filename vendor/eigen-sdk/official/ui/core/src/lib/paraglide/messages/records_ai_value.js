/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Ai_ValueInputs */

const en_records_ai_value = /** @type {(inputs: Records_Ai_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI value`)
};

const de_records_ai_value = /** @type {(inputs: Records_Ai_ValueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI-Wert`)
};

/**
* | output |
* | --- |
* | "AI value" |
*
* @param {Records_Ai_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_ai_value = /** @type {((inputs?: Records_Ai_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Ai_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_ai_value(inputs)
	return en_records_ai_value(inputs)
});