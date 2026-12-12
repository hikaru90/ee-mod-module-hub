/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Phone_Country_CodeInputs */

const en_domains_phone_country_code = /** @type {(inputs: Domains_Phone_Country_CodeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Phone country code`)
};

const de_domains_phone_country_code = /** @type {(inputs: Domains_Phone_Country_CodeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ländervorwahl`)
};

/**
* | output |
* | --- |
* | "Phone country code" |
*
* @param {Domains_Phone_Country_CodeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_phone_country_code = /** @type {((inputs?: Domains_Phone_Country_CodeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Phone_Country_CodeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_phone_country_code(inputs)
	return en_domains_phone_country_code(inputs)
});