/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Placeholder_DomainInputs */

const en_domains_placeholder_domain = /** @type {(inputs: Domains_Placeholder_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`yourcompany.com`)
};

const de_domains_placeholder_domain = /** @type {(inputs: Domains_Placeholder_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`deinefirma.de`)
};

/**
* | output |
* | --- |
* | "yourcompany.com" |
*
* @param {Domains_Placeholder_DomainInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_placeholder_domain = /** @type {((inputs?: Domains_Placeholder_DomainInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Placeholder_DomainInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_placeholder_domain(inputs)
	return en_domains_placeholder_domain(inputs)
});