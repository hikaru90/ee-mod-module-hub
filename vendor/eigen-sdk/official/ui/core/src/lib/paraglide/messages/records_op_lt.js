/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_LtInputs */

const en_records_op_lt = /** @type {(inputs: Records_Op_LtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is less than`)
};

const de_records_op_lt = /** @type {(inputs: Records_Op_LtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist kleiner als`)
};

/**
* | output |
* | --- |
* | "is less than" |
*
* @param {Records_Op_LtInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_lt = /** @type {((inputs?: Records_Op_LtInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_LtInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_lt(inputs)
	return en_records_op_lt(inputs)
});