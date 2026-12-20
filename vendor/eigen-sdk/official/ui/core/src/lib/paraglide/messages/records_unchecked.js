/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_UncheckedInputs */

const en_records_unchecked = /** @type {(inputs: Records_UncheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Not checked`)
};

const de_records_unchecked = /** @type {(inputs: Records_UncheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nicht angehakt`)
};

/**
* | output |
* | --- |
* | "Not checked" |
*
* @param {Records_UncheckedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_unchecked = /** @type {((inputs?: Records_UncheckedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_UncheckedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_unchecked(inputs)
	return en_records_unchecked(inputs)
});