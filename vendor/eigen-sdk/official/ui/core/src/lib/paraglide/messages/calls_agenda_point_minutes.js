/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Calls_Agenda_Point_MinutesInputs */

const en_calls_agenda_point_minutes = /** @type {(inputs: Calls_Agenda_Point_MinutesInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Planned minutes for point ${i?.n}`)
};

const de_calls_agenda_point_minutes = /** @type {(inputs: Calls_Agenda_Point_MinutesInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Geplante Minuten für Punkt ${i?.n}`)
};

/**
* | output |
* | --- |
* | "Planned minutes for point {n}" |
*
* @param {Calls_Agenda_Point_MinutesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_point_minutes = /** @type {((inputs: Calls_Agenda_Point_MinutesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Point_MinutesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_point_minutes(inputs)
	return en_calls_agenda_point_minutes(inputs)
});