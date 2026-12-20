/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Agenda_Minutes_PlaceholderInputs */

const en_calls_agenda_minutes_placeholder = /** @type {(inputs: Calls_Agenda_Minutes_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`min`)
};

const de_calls_agenda_minutes_placeholder = /** @type {(inputs: Calls_Agenda_Minutes_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Min.`)
};

/**
* | output |
* | --- |
* | "min" |
*
* @param {Calls_Agenda_Minutes_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_agenda_minutes_placeholder = /** @type {((inputs?: Calls_Agenda_Minutes_PlaceholderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Agenda_Minutes_PlaceholderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_agenda_minutes_placeholder(inputs)
	return en_calls_agenda_minutes_placeholder(inputs)
});