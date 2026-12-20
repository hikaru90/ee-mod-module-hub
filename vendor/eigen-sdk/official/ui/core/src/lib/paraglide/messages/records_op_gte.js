/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_GteInputs */

const en_records_op_gte = /** @type {(inputs: Records_Op_GteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is at least`)
};

const de_records_op_gte = /** @type {(inputs: Records_Op_GteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist mindestens`)
};

/**
* | output |
* | --- |
* | "is at least" |
*
* @param {Records_Op_GteInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_gte = /** @type {((inputs?: Records_Op_GteInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_GteInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_gte(inputs)
	return en_records_op_gte(inputs)
});