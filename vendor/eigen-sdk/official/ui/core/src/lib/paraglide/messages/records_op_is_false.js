/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_FalseInputs */

const en_records_op_is_false = /** @type {(inputs: Records_Op_Is_FalseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is not checked`)
};

const de_records_op_is_false = /** @type {(inputs: Records_Op_Is_FalseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist nicht angehakt`)
};

/**
* | output |
* | --- |
* | "is not checked" |
*
* @param {Records_Op_Is_FalseInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_false = /** @type {((inputs?: Records_Op_Is_FalseInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_FalseInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_false(inputs)
	return en_records_op_is_false(inputs)
});