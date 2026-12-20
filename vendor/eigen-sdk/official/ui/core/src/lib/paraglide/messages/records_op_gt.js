/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_GtInputs */

const en_records_op_gt = /** @type {(inputs: Records_Op_GtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is more than`)
};

const de_records_op_gt = /** @type {(inputs: Records_Op_GtInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist größer als`)
};

/**
* | output |
* | --- |
* | "is more than" |
*
* @param {Records_Op_GtInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_gt = /** @type {((inputs?: Records_Op_GtInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_GtInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_gt(inputs)
	return en_records_op_gt(inputs)
});