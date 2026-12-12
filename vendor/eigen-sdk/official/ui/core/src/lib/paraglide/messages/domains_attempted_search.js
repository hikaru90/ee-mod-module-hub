/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Attempted_SearchInputs */

const en_domains_attempted_search = /** @type {(inputs: Domains_Attempted_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Searching for a domain to buy`)
};

const de_domains_attempted_search = /** @type {(inputs: Domains_Attempted_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nach einer Domain zum Kaufen suchen`)
};

/**
* | output |
* | --- |
* | "Searching for a domain to buy" |
*
* @param {Domains_Attempted_SearchInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_search = /** @type {((inputs?: Domains_Attempted_SearchInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_SearchInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_search(inputs)
	return en_domains_attempted_search(inputs)
});