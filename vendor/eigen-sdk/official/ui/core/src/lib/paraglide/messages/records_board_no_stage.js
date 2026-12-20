/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Board_No_StageInputs */

const en_records_board_no_stage = /** @type {(inputs: Records_Board_No_StageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No stage`)
};

const de_records_board_no_stage = /** @type {(inputs: Records_Board_No_StageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ohne Phase`)
};

/**
* | output |
* | --- |
* | "No stage" |
*
* @param {Records_Board_No_StageInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_board_no_stage = /** @type {((inputs?: Records_Board_No_StageInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Board_No_StageInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_board_no_stage(inputs)
	return en_records_board_no_stage(inputs)
});