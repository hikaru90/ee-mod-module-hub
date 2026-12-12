/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Form_No_One_FoundInputs */

const en_calls_form_no_one_found = /** @type {(inputs: Calls_Form_No_One_FoundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one found.`)
};

const de_calls_form_no_one_found = /** @type {(inputs: Calls_Form_No_One_FoundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Niemand gefunden.`)
};

/**
* | output |
* | --- |
* | "No one found." |
*
* @param {Calls_Form_No_One_FoundInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_form_no_one_found = /** @type {((inputs?: Calls_Form_No_One_FoundInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Form_No_One_FoundInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_form_no_one_found(inputs)
	return en_calls_form_no_one_found(inputs)
});