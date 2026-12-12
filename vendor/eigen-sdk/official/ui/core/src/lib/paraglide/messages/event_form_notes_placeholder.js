/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Event_Form_Notes_PlaceholderInputs */

const en_event_form_notes_placeholder = /** @type {(inputs: Event_Form_Notes_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What everyone should know beforehand`)
};

const de_event_form_notes_placeholder = /** @type {(inputs: Event_Form_Notes_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Was alle vorher wissen sollten`)
};

/**
* | output |
* | --- |
* | "What everyone should know beforehand" |
*
* @param {Event_Form_Notes_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_form_notes_placeholder = /** @type {((inputs?: Event_Form_Notes_PlaceholderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_Form_Notes_PlaceholderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_form_notes_placeholder(inputs)
	return en_event_form_notes_placeholder(inputs)
});