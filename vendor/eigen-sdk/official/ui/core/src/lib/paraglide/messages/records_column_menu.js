/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ column: NonNullable<unknown> }} Records_Column_MenuInputs */

const en_records_column_menu = /** @type {(inputs: Records_Column_MenuInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.column}: sort, filter, hide`)
};

const de_records_column_menu = /** @type {(inputs: Records_Column_MenuInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.column}: sortieren, filtern, ausblenden`)
};

/**
* | output |
* | --- |
* | "{column}: sort, filter, hide" |
*
* @param {Records_Column_MenuInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_column_menu = /** @type {((inputs: Records_Column_MenuInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Column_MenuInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_column_menu(inputs)
	return en_records_column_menu(inputs)
});