/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Form_Guests_LabelInputs */

const en_calls_form_guests_label = /** @type {(inputs: Calls_Form_Guests_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guests (email)`)
};

const de_calls_form_guests_label = /** @type {(inputs: Calls_Form_Guests_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gäste (E-Mail)`)
};

/**
* | output |
* | --- |
* | "Guests (email)" |
*
* @param {Calls_Form_Guests_LabelInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_form_guests_label = /** @type {((inputs?: Calls_Form_Guests_LabelInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Form_Guests_LabelInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_form_guests_label(inputs)
	return en_calls_form_guests_label(inputs)
});