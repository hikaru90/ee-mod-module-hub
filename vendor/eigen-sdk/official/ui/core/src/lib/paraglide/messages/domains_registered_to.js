/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ organization: NonNullable<unknown> }} Domains_Registered_ToInputs */

const en_domains_registered_to = /** @type {(inputs: Domains_Registered_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`It is registered to ${i?.organization}; the company owns it.`)
};

const de_domains_registered_to = /** @type {(inputs: Domains_Registered_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sie wird auf ${i?.organization} registriert; sie gehört der Firma.`)
};

/**
* | output |
* | --- |
* | "It is registered to {organization}; the company owns it." |
*
* @param {Domains_Registered_ToInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_registered_to = /** @type {((inputs: Domains_Registered_ToInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Registered_ToInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_registered_to(inputs)
	return en_domains_registered_to(inputs)
});