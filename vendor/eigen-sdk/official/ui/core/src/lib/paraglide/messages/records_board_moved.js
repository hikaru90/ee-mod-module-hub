/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ title: NonNullable<unknown>, stage: NonNullable<unknown> }} Records_Board_MovedInputs */

const en_records_board_moved = /** @type {(inputs: Records_Board_MovedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.title} moved to ${i?.stage}`)
};

const de_records_board_moved = /** @type {(inputs: Records_Board_MovedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.title} nach ${i?.stage} verschoben`)
};

/**
* | output |
* | --- |
* | "{title} moved to {stage}" |
*
* @param {Records_Board_MovedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_board_moved = /** @type {((inputs: Records_Board_MovedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Board_MovedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_board_moved(inputs)
	return en_records_board_moved(inputs)
});