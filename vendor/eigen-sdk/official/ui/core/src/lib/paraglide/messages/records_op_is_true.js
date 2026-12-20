/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_TrueInputs */

const en_records_op_is_true = /** @type {(inputs: Records_Op_Is_TrueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is checked`)
};

const de_records_op_is_true = /** @type {(inputs: Records_Op_Is_TrueInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist angehakt`)
};

/**
* | output |
* | --- |
* | "is checked" |
*
* @param {Records_Op_Is_TrueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_true = /** @type {((inputs?: Records_Op_Is_TrueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_TrueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_true(inputs)
	return en_records_op_is_true(inputs)
});