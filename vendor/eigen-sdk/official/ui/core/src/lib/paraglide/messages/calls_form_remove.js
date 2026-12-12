/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ email: NonNullable<unknown> }} Calls_Form_RemoveInputs */

const en_calls_form_remove = /** @type {(inputs: Calls_Form_RemoveInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove ${i?.email}`)
};

const de_calls_form_remove = /** @type {(inputs: Calls_Form_RemoveInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.email} entfernen`)
};

/**
* | output |
* | --- |
* | "Remove {email}" |
*
* @param {Calls_Form_RemoveInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_form_remove = /** @type {((inputs: Calls_Form_RemoveInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Form_RemoveInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_form_remove(inputs)
	return en_calls_form_remove(inputs)
});