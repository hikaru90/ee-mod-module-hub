/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_BeforeInputs */

const en_records_op_before = /** @type {(inputs: Records_Op_BeforeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is before`)
};

const de_records_op_before = /** @type {(inputs: Records_Op_BeforeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist vor`)
};

/**
* | output |
* | --- |
* | "is before" |
*
* @param {Records_Op_BeforeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_before = /** @type {((inputs?: Records_Op_BeforeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_BeforeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_before(inputs)
	return en_records_op_before(inputs)
});