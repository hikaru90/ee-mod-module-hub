/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Kind_CallInputs */

const en_records_kind_call = /** @type {(inputs: Records_Kind_CallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Call`)
};

const de_records_kind_call = /** @type {(inputs: Records_Kind_CallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anruf`)
};

/**
* | output |
* | --- |
* | "Call" |
*
* @param {Records_Kind_CallInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_kind_call = /** @type {((inputs?: Records_Kind_CallInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Kind_CallInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_kind_call(inputs)
	return en_records_kind_call(inputs)
});