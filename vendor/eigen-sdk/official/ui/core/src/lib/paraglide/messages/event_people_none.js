/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Event_People_NoneInputs */

const en_event_people_none = /** @type {(inputs: Event_People_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one found. Type an email address to invite someone new.`)
};

const de_event_people_none = /** @type {(inputs: Event_People_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Niemand gefunden. Gib eine E-Mail-Adresse ein, um jemand Neues einzuladen.`)
};

/**
* | output |
* | --- |
* | "No one found. Type an email address to invite someone new." |
*
* @param {Event_People_NoneInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_people_none = /** @type {((inputs?: Event_People_NoneInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_People_NoneInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_people_none(inputs)
	return en_event_people_none(inputs)
});