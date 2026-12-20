/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Hide_ColumnInputs */

const en_records_hide_column = /** @type {(inputs: Records_Hide_ColumnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hide column`)
};

const de_records_hide_column = /** @type {(inputs: Records_Hide_ColumnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Spalte ausblenden`)
};

/**
* | output |
* | --- |
* | "Hide column" |
*
* @param {Records_Hide_ColumnInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_hide_column = /** @type {((inputs?: Records_Hide_ColumnInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Hide_ColumnInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_hide_column(inputs)
	return en_records_hide_column(inputs)
});