/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Domains_Search_FailedInputs */

const en_domains_search_failed = /** @type {(inputs: Domains_Search_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`The search failed (HTTP ${i?.status}).`)
};

const de_domains_search_failed = /** @type {(inputs: Domains_Search_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Die Suche ist fehlgeschlagen (HTTP ${i?.status}).`)
};

/**
* | output |
* | --- |
* | "The search failed (HTTP {status})." |
*
* @param {Domains_Search_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_search_failed = /** @type {((inputs: Domains_Search_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Search_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_search_failed(inputs)
	return en_domains_search_failed(inputs)
});