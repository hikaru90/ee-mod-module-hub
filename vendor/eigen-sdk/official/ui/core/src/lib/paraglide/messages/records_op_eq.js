/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_EqInputs */

const en_records_op_eq = /** @type {(inputs: Records_Op_EqInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`equals`)
};

const de_records_op_eq = /** @type {(inputs: Records_Op_EqInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist gleich`)
};

/**
* | output |
* | --- |
* | "equals" |
*
* @param {Records_Op_EqInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_eq = /** @type {((inputs?: Records_Op_EqInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_EqInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_eq(inputs)
	return en_records_op_eq(inputs)
});