/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Placeholder_NameInputs */

const en_domains_placeholder_name = /** @type {(inputs: Domains_Placeholder_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`yourcompany`)
};

const de_domains_placeholder_name = /** @type {(inputs: Domains_Placeholder_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`deinefirma`)
};

/**
* | output |
* | --- |
* | "yourcompany" |
*
* @param {Domains_Placeholder_NameInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_placeholder_name = /** @type {((inputs?: Domains_Placeholder_NameInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Placeholder_NameInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_placeholder_name(inputs)
	return en_domains_placeholder_name(inputs)
});