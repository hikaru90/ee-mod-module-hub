/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_LteInputs */

const en_records_op_lte = /** @type {(inputs: Records_Op_LteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is at most`)
};

const de_records_op_lte = /** @type {(inputs: Records_Op_LteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist höchstens`)
};

/**
* | output |
* | --- |
* | "is at most" |
*
* @param {Records_Op_LteInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_lte = /** @type {((inputs?: Records_Op_LteInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_LteInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_lte(inputs)
	return en_records_op_lte(inputs)
});