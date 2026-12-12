/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calls_Form_Search_PeopleInputs */

const en_calls_form_search_people = /** @type {(inputs: Calls_Form_Search_PeopleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search people`)
};

const de_calls_form_search_people = /** @type {(inputs: Calls_Form_Search_PeopleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Personen suchen`)
};

/**
* | output |
* | --- |
* | "Search people" |
*
* @param {Calls_Form_Search_PeopleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const calls_form_search_people = /** @type {((inputs?: Calls_Form_Search_PeopleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calls_Form_Search_PeopleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_calls_form_search_people(inputs)
	return en_calls_form_search_people(inputs)
});