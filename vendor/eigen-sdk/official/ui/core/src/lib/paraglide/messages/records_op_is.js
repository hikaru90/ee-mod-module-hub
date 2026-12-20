/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_IsInputs */

const en_records_op_is = /** @type {(inputs: Records_Op_IsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is`)
};

const de_records_op_is = /** @type {(inputs: Records_Op_IsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist`)
};

/**
* | output |
* | --- |
* | "is" |
*
* @param {Records_Op_IsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is = /** @type {((inputs?: Records_Op_IsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_IsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is(inputs)
	return en_records_op_is(inputs)
});