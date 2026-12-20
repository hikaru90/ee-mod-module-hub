/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Starts_WithInputs */

const en_records_op_starts_with = /** @type {(inputs: Records_Op_Starts_WithInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`starts with`)
};

const de_records_op_starts_with = /** @type {(inputs: Records_Op_Starts_WithInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`beginnt mit`)
};

/**
* | output |
* | --- |
* | "starts with" |
*
* @param {Records_Op_Starts_WithInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_starts_with = /** @type {((inputs?: Records_Op_Starts_WithInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Starts_WithInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_starts_with(inputs)
	return en_records_op_starts_with(inputs)
});