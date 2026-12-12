/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ error: NonNullable<unknown> }} Domains_Failed_Nothing_ChargedInputs */

const en_domains_failed_nothing_charged = /** @type {(inputs: Domains_Failed_Nothing_ChargedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.error} Nothing stays charged for a failed registration.`)
};

const de_domains_failed_nothing_charged = /** @type {(inputs: Domains_Failed_Nothing_ChargedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.error} Für eine fehlgeschlagene Registrierung bleibt nichts berechnet.`)
};

/**
* | output |
* | --- |
* | "{error} Nothing stays charged for a failed registration." |
*
* @param {Domains_Failed_Nothing_ChargedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_failed_nothing_charged = /** @type {((inputs: Domains_Failed_Nothing_ChargedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Failed_Nothing_ChargedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_failed_nothing_charged(inputs)
	return en_domains_failed_nothing_charged(inputs)
});