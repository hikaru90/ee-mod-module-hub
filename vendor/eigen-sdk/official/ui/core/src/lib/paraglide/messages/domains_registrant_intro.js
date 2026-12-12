/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Registrant_IntroInputs */

const en_domains_registrant_intro = /** @type {(inputs: Domains_Registrant_IntroInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`is registered to the company. Registries need a contact for it; privacy protection keeps these details out of public lookups.`)
};

const de_domains_registrant_intro = /** @type {(inputs: Domains_Registrant_IntroInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`wird auf die Firma registriert. Registrys brauchen dafür einen Kontakt; der Datenschutz hält diese Angaben aus öffentlichen Abfragen heraus.`)
};

/**
* | output |
* | --- |
* | "is registered to the company. Registries need a contact for it; privacy protection keeps these details out of public lookups." |
*
* @param {Domains_Registrant_IntroInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_registrant_intro = /** @type {((inputs?: Domains_Registrant_IntroInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Registrant_IntroInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_registrant_intro(inputs)
	return en_domains_registrant_intro(inputs)
});