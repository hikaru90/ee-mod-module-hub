/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Calls_Agenda_Point_TitleInputs */

const en_calls_agenda_point_title = /** @type {(inputs: Calls_Agenda_Point_TitleInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Agenda point ${i?.n}`)
};

const de_calls_agenda_point_title = /** @type {(inputs: Calls_Agenda_Point_TitleInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Punkt ${i?.n}`)
};

/**
* | output |
* | --- |
* | "Agenda point {n}" |
*
* @param {Calls_Agenda_Point_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_point_title = /** @type {((inputs: Calls_Agenda_Point_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Point_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_point_title(inputs)
	return en_calls_agenda_point_title(inputs)
});