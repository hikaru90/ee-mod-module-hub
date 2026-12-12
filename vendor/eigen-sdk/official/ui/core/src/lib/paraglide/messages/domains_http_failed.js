/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Domains_Http_FailedInputs */

const en_domains_http_failed = /** @type {(inputs: Domains_Http_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`That did not work (HTTP ${i?.status}).`)
};

const de_domains_http_failed = /** @type {(inputs: Domains_Http_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Das hat nicht geklappt (HTTP ${i?.status}).`)
};

/**
* | output |
* | --- |
* | "That did not work (HTTP {status})." |
*
* @param {Domains_Http_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_http_failed = /** @type {((inputs: Domains_Http_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Http_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_http_failed(inputs)
	return en_domains_http_failed(inputs)
});