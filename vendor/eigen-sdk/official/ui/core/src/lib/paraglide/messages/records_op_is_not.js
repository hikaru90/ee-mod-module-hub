/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_NotInputs */

const en_records_op_is_not = /** @type {(inputs: Records_Op_Is_NotInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is not`)
};

const de_records_op_is_not = /** @type {(inputs: Records_Op_Is_NotInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist nicht`)
};

/**
* | output |
* | --- |
* | "is not" |
*
* @param {Records_Op_Is_NotInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_not = /** @type {((inputs?: Records_Op_Is_NotInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_NotInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_not(inputs)
	return en_records_op_is_not(inputs)
});