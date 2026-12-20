/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_None_OfInputs */

const en_records_op_is_none_of = /** @type {(inputs: Records_Op_Is_None_OfInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is none of`)
};

const de_records_op_is_none_of = /** @type {(inputs: Records_Op_Is_None_OfInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist keines von`)
};

/**
* | output |
* | --- |
* | "is none of" |
*
* @param {Records_Op_Is_None_OfInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_none_of = /** @type {((inputs?: Records_Op_Is_None_OfInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_None_OfInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_none_of(inputs)
	return en_records_op_is_none_of(inputs)
});