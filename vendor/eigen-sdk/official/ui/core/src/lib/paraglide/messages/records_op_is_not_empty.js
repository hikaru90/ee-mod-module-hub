/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Op_Is_Not_EmptyInputs */

const en_records_op_is_not_empty = /** @type {(inputs: Records_Op_Is_Not_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is not empty`)
};

const de_records_op_is_not_empty = /** @type {(inputs: Records_Op_Is_Not_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`ist nicht leer`)
};

/**
* | output |
* | --- |
* | "is not empty" |
*
* @param {Records_Op_Is_Not_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_op_is_not_empty = /** @type {((inputs?: Records_Op_Is_Not_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Op_Is_Not_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_op_is_not_empty(inputs)
	return en_records_op_is_not_empty(inputs)
});