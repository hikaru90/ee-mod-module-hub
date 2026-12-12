/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Attempted_ConnectInputs */

const en_domains_attempted_connect = /** @type {(inputs: Domains_Attempted_ConnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adding a domain the company already has`)
};

const de_domains_attempted_connect = /** @type {(inputs: Domains_Attempted_ConnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eine Domain hinzufügen, die die Firma schon hat`)
};

/**
* | output |
* | --- |
* | "Adding a domain the company already has" |
*
* @param {Domains_Attempted_ConnectInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_connect = /** @type {((inputs?: Domains_Attempted_ConnectInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_ConnectInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_connect(inputs)
	return en_domains_attempted_connect(inputs)
});