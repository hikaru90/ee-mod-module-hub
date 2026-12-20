/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Search_FieldsInputs */

const en_records_search_fields = /** @type {(inputs: Records_Search_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search fields`)
};

const de_records_search_fields = /** @type {(inputs: Records_Search_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Felder suchen`)
};

/**
* | output |
* | --- |
* | "Search fields" |
*
* @param {Records_Search_FieldsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_search_fields = /** @type {((inputs?: Records_Search_FieldsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Search_FieldsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_search_fields(inputs)
	return en_records_search_fields(inputs)
});