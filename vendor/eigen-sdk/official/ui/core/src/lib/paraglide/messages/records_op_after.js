/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_AfterInputs */

const en_records_op_after = /** @type {(inputs: Records_Op_AfterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is after`)
};

const de_records_op_after = /** @type {(inputs: Records_Op_AfterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist nach`)
};

/**
* | output |
* | --- |
* | "is after" |
*
* @param {Records_Op_AfterInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_after = /** @type {((inputs?: Records_Op_AfterInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_AfterInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_after(inputs)
	return en_records_op_after(inputs)
});