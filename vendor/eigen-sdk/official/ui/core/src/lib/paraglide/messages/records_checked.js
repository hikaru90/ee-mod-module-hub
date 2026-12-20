/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_CheckedInputs */

const en_records_checked = /** @type {(inputs: Records_CheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Checked`)
};

const de_records_checked = /** @type {(inputs: Records_CheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Angehakt`)
};

/**
* | output |
* | --- |
* | "Checked" |
*
* @param {Records_CheckedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_checked = /** @type {((inputs?: Records_CheckedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_CheckedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_checked(inputs)
	return en_records_checked(inputs)
});