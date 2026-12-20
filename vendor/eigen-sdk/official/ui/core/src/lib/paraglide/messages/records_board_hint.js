/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Board_HintInputs */

const en_records_board_hint = /** @type {(inputs: Records_Board_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Shift and the arrow keys move the card to another stage or up and down.`)
};

const de_records_board_hint = /** @type {(inputs: Records_Board_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Umschalt und die Pfeiltasten verschieben die Karte in eine andere Phase oder nach oben und unten.`)
};

/**
* | output |
* | --- |
* | "Shift and the arrow keys move the card to another stage or up and down." |
*
* @param {Records_Board_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_board_hint = /** @type {((inputs?: Records_Board_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Board_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_board_hint(inputs)
	return en_records_board_hint(inputs)
});