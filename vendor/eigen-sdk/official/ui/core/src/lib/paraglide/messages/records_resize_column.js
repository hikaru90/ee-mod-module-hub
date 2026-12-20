/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ column: NonNullable<unknown> }} Records_Resize_ColumnInputs */

const en_records_resize_column = /** @type {(inputs: Records_Resize_ColumnInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Resize ${i?.column}`)
};

const de_records_resize_column = /** @type {(inputs: Records_Resize_ColumnInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Breite von ${i?.column} ändern`)
};

/**
* | output |
* | --- |
* | "Resize {column}" |
*
* @param {Records_Resize_ColumnInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_resize_column = /** @type {((inputs: Records_Resize_ColumnInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Resize_ColumnInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_resize_column(inputs)
	return en_records_resize_column(inputs)
});