/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Not_ContainsInputs */

const en_records_op_not_contains = /** @type {(inputs: Records_Op_Not_ContainsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`does not contain`)
};

const de_records_op_not_contains = /** @type {(inputs: Records_Op_Not_ContainsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`enthält nicht`)
};

/**
* | output |
* | --- |
* | "does not contain" |
*
* @param {Records_Op_Not_ContainsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_not_contains = /** @type {((inputs?: Records_Op_Not_ContainsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Not_ContainsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_not_contains(inputs)
	return en_records_op_not_contains(inputs)
});