/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Event_People_ColleaguesInputs */

const en_event_people_colleagues = /** @type {(inputs: Event_People_ColleaguesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Colleagues`)
};

const de_event_people_colleagues = /** @type {(inputs: Event_People_ColleaguesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kolleg:innen`)
};

/**
* | output |
* | --- |
* | "Colleagues" |
*
* @param {Event_People_ColleaguesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_people_colleagues = /** @type {((inputs?: Event_People_ColleaguesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_People_ColleaguesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_people_colleagues(inputs)
	return en_event_people_colleagues(inputs)
});