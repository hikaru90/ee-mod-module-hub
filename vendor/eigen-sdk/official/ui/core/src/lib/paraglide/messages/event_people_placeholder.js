/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Event_People_PlaceholderInputs */

const en_event_people_placeholder = /** @type {(inputs: Event_People_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add people by name or email`)
};

const de_event_people_placeholder = /** @type {(inputs: Event_People_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Personen per Name oder E-Mail hinzufügen`)
};

/**
* | output |
* | --- |
* | "Add people by name or email" |
*
* @param {Event_People_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_people_placeholder = /** @type {((inputs?: Event_People_PlaceholderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_People_PlaceholderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_people_placeholder(inputs)
	return en_event_people_placeholder(inputs)
});