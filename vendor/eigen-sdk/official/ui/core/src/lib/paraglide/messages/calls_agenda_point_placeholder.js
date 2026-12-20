/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Agenda_Point_PlaceholderInputs */

const en_calls_agenda_point_placeholder = /** @type {(inputs: Calls_Agenda_Point_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Agenda point`)
};

const de_calls_agenda_point_placeholder = /** @type {(inputs: Calls_Agenda_Point_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Punkt der Agenda`)
};

/**
* | output |
* | --- |
* | "Agenda point" |
*
* @param {Calls_Agenda_Point_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_point_placeholder = /** @type {((inputs?: Calls_Agenda_Point_PlaceholderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Point_PlaceholderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_point_placeholder(inputs)
	return en_calls_agenda_point_placeholder(inputs)
});