/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Agenda_Move_DownInputs */

const en_calls_agenda_move_down = /** @type {(inputs: Calls_Agenda_Move_DownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move down`)
};

const de_calls_agenda_move_down = /** @type {(inputs: Calls_Agenda_Move_DownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nach unten`)
};

/**
* | output |
* | --- |
* | "Move down" |
*
* @param {Calls_Agenda_Move_DownInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_move_down = /** @type {((inputs?: Calls_Agenda_Move_DownInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Move_DownInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_move_down(inputs)
	return en_calls_agenda_move_down(inputs)
});