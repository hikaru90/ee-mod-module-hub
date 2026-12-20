/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_FieldsInputs */

const en_records_fields = /** @type {(inputs: Records_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fields`)
};

const de_records_fields = /** @type {(inputs: Records_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Felder`)
};

/**
* | output |
* | --- |
* | "Fields" |
*
* @param {Records_FieldsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_fields = /** @type {((inputs?: Records_FieldsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_FieldsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_fields(inputs)
	return en_records_fields(inputs)
});