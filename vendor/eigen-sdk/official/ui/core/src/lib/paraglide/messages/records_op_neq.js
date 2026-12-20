/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_NeqInputs */

const en_records_op_neq = /** @type {(inputs: Records_Op_NeqInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`does not equal`)
};

const de_records_op_neq = /** @type {(inputs: Records_Op_NeqInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist ungleich`)
};

/**
* | output |
* | --- |
* | "does not equal" |
*
* @param {Records_Op_NeqInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_neq = /** @type {((inputs?: Records_Op_NeqInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_NeqInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_neq(inputs)
	return en_records_op_neq(inputs)
});