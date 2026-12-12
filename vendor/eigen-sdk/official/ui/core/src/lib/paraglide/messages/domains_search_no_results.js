/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Search_No_ResultsInputs */

const en_domains_search_no_results = /** @type {(inputs: Domains_Search_No_ResultsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The search answered without results.`)
};

const de_domains_search_no_results = /** @type {(inputs: Domains_Search_No_ResultsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Suche hat ohne Ergebnisse geantwortet.`)
};

/**
* | output |
* | --- |
* | "The search answered without results." |
*
* @param {Domains_Search_No_ResultsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_search_no_results = /** @type {((inputs?: Domains_Search_No_ResultsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Search_No_ResultsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_search_no_results(inputs)
	return en_domains_search_no_results(inputs)
});