/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_DescendingInputs */

const en_records_descending = /** @type {(inputs: Records_DescendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Descending`)
};

const de_records_descending = /** @type {(inputs: Records_DescendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Absteigend`)
};

/**
* | output |
* | --- |
* | "Descending" |
*
* @param {Records_DescendingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_descending = /** @type {((inputs?: Records_DescendingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_DescendingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_descending(inputs)
	return en_records_descending(inputs)
});