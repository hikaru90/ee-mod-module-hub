/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Your_DomainInputs */

const en_domains_your_domain = /** @type {(inputs: Domains_Your_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your domain`)
};

const de_domains_your_domain = /** @type {(inputs: Domains_Your_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deine Domain`)
};

/**
* | output |
* | --- |
* | "Your domain" |
*
* @param {Domains_Your_DomainInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_your_domain = /** @type {((inputs?: Domains_Your_DomainInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Your_DomainInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_your_domain(inputs)
	return en_domains_your_domain(inputs)
});