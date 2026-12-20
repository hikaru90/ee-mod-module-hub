/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ attribute: NonNullable<unknown>, value: NonNullable<unknown> }} Records_Edit_FieldInputs */

const en_records_edit_field = /** @type {(inputs: Records_Edit_FieldInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Edit ${i?.attribute}: ${i?.value}`)
};

const de_records_edit_field = /** @type {(inputs: Records_Edit_FieldInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.attribute} bearbeiten: ${i?.value}`)
};

/**
* | output |
* | --- |
* | "Edit {attribute}: {value}" |
*
* @param {Records_Edit_FieldInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_edit_field = /** @type {((inputs: Records_Edit_FieldInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Edit_FieldInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_edit_field(inputs)
	return en_records_edit_field(inputs)
});