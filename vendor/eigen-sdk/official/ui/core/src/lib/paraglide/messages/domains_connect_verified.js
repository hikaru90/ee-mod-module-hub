/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ domain: NonNullable<unknown> }} Domains_Connect_VerifiedInputs */

const en_domains_connect_verified = /** @type {(inputs: Domains_Connect_VerifiedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Verified — mail can go out from any address at ${i?.domain}.`)
};

const de_domains_connect_verified = /** @type {(inputs: Domains_Connect_VerifiedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Verifiziert – Mails können von jeder Adresse unter ${i?.domain} rausgehen.`)
};

/**
* | output |
* | --- |
* | "Verified — mail can go out from any address at {domain}." |
*
* @param {Domains_Connect_VerifiedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_connect_verified = /** @type {((inputs: Domains_Connect_VerifiedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Connect_VerifiedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_connect_verified(inputs)
	return en_domains_connect_verified(inputs)
});