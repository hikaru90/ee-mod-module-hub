/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Event_People_LabelInputs */

const en_event_people_label = /** @type {(inputs: Event_People_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guests`)
};

const de_event_people_label = /** @type {(inputs: Event_People_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gäste`)
};

/**
* | output |
* | --- |
* | "Guests" |
*
* @param {Event_People_LabelInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_people_label = /** @type {((inputs?: Event_People_LabelInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_People_LabelInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_people_label(inputs)
	return en_event_people_label(inputs)
});