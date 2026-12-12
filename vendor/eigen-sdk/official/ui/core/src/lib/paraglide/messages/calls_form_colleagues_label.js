/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Form_Colleagues_LabelInputs */

const en_calls_form_colleagues_label = /** @type {(inputs: Calls_Form_Colleagues_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Colleagues (optional)`)
};

const de_calls_form_colleagues_label = /** @type {(inputs: Calls_Form_Colleagues_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kolleg:innen (optional)`)
};

/**
* | output |
* | --- |
* | "Colleagues (optional)" |
*
* @param {Calls_Form_Colleagues_LabelInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_form_colleagues_label = /** @type {((inputs?: Calls_Form_Colleagues_LabelInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Form_Colleagues_LabelInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_form_colleagues_label(inputs)
	return en_calls_form_colleagues_label(inputs)
});