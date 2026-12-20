/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_EmptyInputs */

const en_records_op_is_empty = /** @type {(inputs: Records_Op_Is_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is empty`)
};

const de_records_op_is_empty = /** @type {(inputs: Records_Op_Is_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist leer`)
};

/**
* | output |
* | --- |
* | "is empty" |
*
* @param {Records_Op_Is_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_empty = /** @type {((inputs?: Records_Op_Is_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_empty(inputs)
	return en_records_op_is_empty(inputs)
});