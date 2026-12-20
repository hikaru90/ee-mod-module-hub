/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_OnInputs */

const en_records_op_on = /** @type {(inputs: Records_Op_OnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is on`)
};

const de_records_op_on = /** @type {(inputs: Records_Op_OnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist am`)
};

/**
* | output |
* | --- |
* | "is on" |
*
* @param {Records_Op_OnInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_on = /** @type {((inputs?: Records_Op_OnInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_OnInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_on(inputs)
	return en_records_op_on(inputs)
});