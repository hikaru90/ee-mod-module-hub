/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Address_Line2Inputs */

const en_domains_address_line2 = /** @type {(inputs: Domains_Address_Line2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Address line 2 (optional)`)
};

const de_domains_address_line2 = /** @type {(inputs: Domains_Address_Line2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adresszeile 2 (optional)`)
};

/**
* | output |
* | --- |
* | "Address line 2 (optional)" |
*
* @param {Domains_Address_Line2Inputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_address_line2 = /** @type {((inputs?: Domains_Address_Line2Inputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Address_Line2Inputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_address_line2(inputs)
	return en_domains_address_line2(inputs)
});