/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown>, value: NonNullable<unknown> }} Records_Suggestion_ForInputs */

const en_records_suggestion_for = /** @type {(inputs: Records_Suggestion_ForInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Suggested ${i?.attribute}: ${i?.value}`)
};

const de_records_suggestion_for = /** @type {(inputs: Records_Suggestion_ForInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Vorschlag für ${i?.attribute}: ${i?.value}`)
};

/**
* | output |
* | --- |
* | "Suggested {attribute}: {value}" |
*
* @param {Records_Suggestion_ForInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_suggestion_for = /** @type {((inputs: Records_Suggestion_ForInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Suggestion_ForInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_suggestion_for(inputs)
	return en_records_suggestion_for(inputs)
});