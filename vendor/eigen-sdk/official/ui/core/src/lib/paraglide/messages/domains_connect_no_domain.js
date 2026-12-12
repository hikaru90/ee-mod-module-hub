/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Connect_No_DomainInputs */

const en_domains_connect_no_domain = /** @type {(inputs: Domains_Connect_No_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The server answered without the domain.`)
};

const de_domains_connect_no_domain = /** @type {(inputs: Domains_Connect_No_DomainInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Der Server hat ohne die Domain geantwortet.`)
};

/**
* | output |
* | --- |
* | "The server answered without the domain." |
*
* @param {Domains_Connect_No_DomainInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_connect_no_domain = /** @type {((inputs?: Domains_Connect_No_DomainInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Connect_No_DomainInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_connect_no_domain(inputs)
	return en_domains_connect_no_domain(inputs)
});