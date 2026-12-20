/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Lists_EmptyInputs */

const en_records_lists_empty = /** @type {(inputs: Records_Lists_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Not in any list yet.`)
};

const de_records_lists_empty = /** @type {(inputs: Records_Lists_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch in keiner Liste.`)
};

/**
* | output |
* | --- |
* | "Not in any list yet." |
*
* @param {Records_Lists_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_lists_empty = /** @type {((inputs?: Records_Lists_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Lists_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_lists_empty(inputs)
	return en_records_lists_empty(inputs)
});