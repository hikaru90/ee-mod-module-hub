/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Agenda_Move_UpInputs */

const en_calls_agenda_move_up = /** @type {(inputs: Calls_Agenda_Move_UpInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move up`)
};

const de_calls_agenda_move_up = /** @type {(inputs: Calls_Agenda_Move_UpInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nach oben`)
};

/**
* | output |
* | --- |
* | "Move up" |
*
* @param {Calls_Agenda_Move_UpInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_move_up = /** @type {((inputs?: Calls_Agenda_Move_UpInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Move_UpInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_move_up(inputs)
	return en_calls_agenda_move_up(inputs)
});