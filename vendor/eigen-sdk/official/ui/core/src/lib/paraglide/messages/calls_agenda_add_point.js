/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Agenda_Add_PointInputs */

const en_calls_agenda_add_point = /** @type {(inputs: Calls_Agenda_Add_PointInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add point`)
};

const de_calls_agenda_add_point = /** @type {(inputs: Calls_Agenda_Add_PointInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Punkt hinzufügen`)
};

/**
* | output |
* | --- |
* | "Add point" |
*
* @param {Calls_Agenda_Add_PointInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_add_point = /** @type {((inputs?: Calls_Agenda_Add_PointInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Add_PointInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_add_point(inputs)
	return en_calls_agenda_add_point(inputs)
});