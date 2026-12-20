/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown> }} Records_Remove_FilterInputs */

const en_records_remove_filter = /** @type {(inputs: Records_Remove_FilterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove the filter on ${i?.attribute}`)
};

const de_records_remove_filter = /** @type {(inputs: Records_Remove_FilterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Filter auf ${i?.attribute} entfernen`)
};

/**
* | output |
* | --- |
* | "Remove the filter on {attribute}" |
*
* @param {Records_Remove_FilterInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_remove_filter = /** @type {((inputs: Records_Remove_FilterInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Remove_FilterInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_remove_filter(inputs)
	return en_records_remove_filter(inputs)
});