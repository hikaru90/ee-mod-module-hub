/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_StreetInputs */

const en_domains_street = /** @type {(inputs: Domains_StreetInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Street and number`)
};

const de_domains_street = /** @type {(inputs: Domains_StreetInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Straße und Hausnummer`)
};

/**
* | output |
* | --- |
* | "Street and number" |
*
* @param {Domains_StreetInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_street = /** @type {((inputs?: Domains_StreetInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_StreetInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_street(inputs)
	return en_domains_street(inputs)
});