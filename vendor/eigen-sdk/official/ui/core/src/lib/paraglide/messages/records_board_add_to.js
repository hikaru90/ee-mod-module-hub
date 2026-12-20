/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ stage: NonNullable<unknown> }} Records_Board_Add_ToInputs */

const en_records_board_add_to = /** @type {(inputs: Records_Board_Add_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Add to ${i?.stage}`)
};

const de_records_board_add_to = /** @type {(inputs: Records_Board_Add_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Zu ${i?.stage} hinzufügen`)
};

/**
* | output |
* | --- |
* | "Add to {stage}" |
*
* @param {Records_Board_Add_ToInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_board_add_to = /** @type {((inputs: Records_Board_Add_ToInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Board_Add_ToInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_board_add_to(inputs)
	return en_records_board_add_to(inputs)
});